from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy.orm import joinedload
from app.database import SessionLocal
from app.models import User, Post

router = APIRouter(prefix="/api", tags=["home"])

# Dependency to get DB session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


from app.schemas import Stats
@router.get("/home", response_model=Stats)
def home(db: Session = Depends(get_db)):
    site_info = {
        "name": "FastBook",
        "version": "1.0",
        "features": ["Posts", "Comments", "Likes", "Following"],
    }

    recent_posts = db.query(Post).options(joinedload(Post.author)).order_by(Post.timestamp.desc()).limit(5).all()
    total_users = db.query(User).count()
    total_posts = db.query(Post).count()

    return {
        "name": site_info["name"],
        "version": site_info["version"],
        "users": total_users,
        "posts": total_posts,
        "recent_posts": recent_posts,
    }
