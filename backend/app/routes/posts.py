import os
import secrets
import shutil
from fastapi import APIRouter, Depends, Form, UploadFile, File, HTTPException, status, Response
from sqlalchemy.orm import Session, selectinload
from app.database import SessionLocal
from app.models import User, Post, Comment, followers
from app.schemas import Post as PostSchema, Comment as CommentSchema
from app.routes.auth import get_current_user

router = APIRouter(prefix="/api/posts", tags=["posts"])

UPLOAD_DIRECTORY = "static/uploads/posts"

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
        # Generate a secure, random filename
        random_hex = secrets.token_hex(8)
        _, f_ext = os.path.splitext(upload_file.filename)
        picture_fn = random_hex + f_ext
        file_path = os.path.join(destination, picture_fn)

        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(upload_file.file, buffer)
        
        return picture_fn
    finally:
        upload_file.file.close()

@router.post("", response_model=PostSchema, status_code=status.HTTP_201_CREATED)
def create_post(
    content: str = Form(""),
    image: UploadFile = File(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if not content and not image:
        raise HTTPException(status_code=400, detail="Post must have content or an image.")

    image_filename = None
    if image:
        if not image.content_type.startswith("image/"):
             raise HTTPException(status_code=400, detail="Uploaded file is not an image.")
        image_filename = save_upload_file(image, UPLOAD_DIRECTORY)

    new_post = Post(content=content, image_url=image_filename, user_id=current_user.id)
    db.add(new_post)
    db.commit()
    db.refresh(new_post)
    return new_post

@router.post("/{post_id}/like", status_code=status.HTTP_204_NO_CONTENT)
def toggle_like(
    post_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    post = db.query(Post).filter(Post.id == post_id).first()
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")

    # Merge the current_user from another session into the current session
    user_in_session = db.merge(current_user)

    if user_in_session in post.liked_by:
        post.liked_by.remove(user_in_session)
    else:
        post.liked_by.append(user_in_session)
    
    db.commit()

@router.post("/{post_id}/comments", response_model=CommentSchema, status_code=status.HTTP_201_CREATED)
def create_comment(
    post_id: int,
    content: str = Form(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    post = db.get(Post, post_id)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")

    if not content.strip():
        raise HTTPException(status_code=400, detail="Comment content cannot be empty")

    comment = Comment(content=content, user_id=current_user.id, post_id=post_id)
    db.add(comment)
    db.commit()
    db.refresh(comment)
    return comment
    
@router.delete("/{post_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_post(
    post_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Delete a post. Only the author of the post can delete it.
    """
    post = db.get(Post, post_id)
    if not post:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Post not found")

    if post.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to delete this post")

    if post.image_url:
        image_path = os.path.join(UPLOAD_DIRECTORY, post.image_url)
        if os.path.exists(image_path):
            os.remove(image_path)

    db.delete(post)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)

@router.get("/{post_id}", response_model=PostSchema)
def get_post(
    post_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Fetch a single post by its ID.
    """
    post = db.query(Post).options(
        selectinload(Post.author),
        selectinload(Post.comments).selectinload(Comment.author),
        selectinload(Post.liked_by)
    ).filter(Post.id == post_id).first()

    if not post:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Post not found")

    post.is_liked_by_current_user = any(user.id == current_user.id for user in post.liked_by)

    post.like_count = len(post.liked_by)    
    return post
    # No response body needed, frontend will refetch or optimistically update