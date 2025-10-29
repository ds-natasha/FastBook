import os
import secrets
import shutil
from fastapi import APIRouter, Depends, HTTPException, status, Form, UploadFile, File, Response
from sqlalchemy.orm import Session, selectinload
from app.database import SessionLocal
from app.models import User, followers
from app.schemas import UserWithPosts
from app.schemas import UserWithPosts, User as UserSchema
from app.routes.auth import get_current_user

router = APIRouter(prefix="/api/users", tags=["users"])

UPLOAD_DIRECTORY = "static/uploads/profile_pics"

if not os.path.exists(UPLOAD_DIRECTORY):
    os.makedirs(UPLOAD_DIRECTORY)

# Dependency to get DB session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def save_upload_file(upload_file: UploadFile, destination: str) -> str:
    """Saves an uploaded file to a destination and returns the filename."""
    try:
        random_hex = secrets.token_hex(8)
        _, f_ext = os.path.splitext(upload_file.filename)
        picture_fn = random_hex + f_ext
        file_path = os.path.join(destination, picture_fn)

        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(upload_file.file, buffer)
        
        return picture_fn
    finally:
        upload_file.file.close()

@router.get("/{username}", response_model=UserWithPosts)
def get_user_profile(
    username: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Fetch a user's profile and their posts.
    """
    user = db.query(User).options(
        selectinload(User.posts),
        selectinload(User.followers),
        selectinload(User.followed)
    ).filter(User.username == username).first()

    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    # Manually add computed properties for the schema
    user.followers_count = len(user.followers)
    user.following_count = len(user.followed)

    # Merge the current_user into the session to check the follow status
    user_in_session = db.merge(current_user)

    # Check if the current user is following the profile user
    is_following_query = db.query(followers).filter(
        followers.c.follower_id == user_in_session.id,
        followers.c.followed_id == user.id
    ).first()
    user.is_following = is_following_query is not None

    # Sort posts by timestamp descending before returning
    user.posts.sort(key=lambda p: p.timestamp, reverse=True)
    return user

@router.put("/me", response_model=UserSchema)
def update_user_profile(
    # username: str = Form(...),
    # email: str = Form(...),
    bio: str = Form(None),
    profile_pic: UploadFile = File(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    
    db_user = db.query(User).filter(User.id == current_user.id).first()

    if profile_pic:
        if not profile_pic.content_type.startswith("image/"):
            raise HTTPException(status_code=400, detail="Uploaded file is not an image.")
        filename = save_upload_file(profile_pic, UPLOAD_DIRECTORY)
        db_user.profile_pic = filename

    db_user.bio = bio
    db.commit()
    db.refresh(db_user)
    return db_user

@router.delete("/me/profile-pic", status_code=status.HTTP_204_NO_CONTENT)
def remove_profile_picture(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Remove the current user's profile picture.
    """
    db_user = db.get(User, current_user.id)
    db_user.profile_pic = None
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)

@router.post("/{username}/follow", status_code=status.HTTP_204_NO_CONTENT)
def toggle_follow_user(
    username: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Follow or unfollow a user.
    """
    user_to_follow = db.query(User).filter(User.username == username).first()

    if not user_to_follow:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    if user_to_follow.id == current_user.id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="You cannot follow yourself")

    # We need to use the user object attached to the current session
    user_in_session = db.merge(current_user)

    if user_to_follow in user_in_session.followed:
        user_in_session.followed.remove(user_to_follow)
    else:
        user_in_session.followed.append(user_to_follow)
    
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
