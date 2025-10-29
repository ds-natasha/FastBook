from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session, joinedload
from typing import List

from app.database import SessionLocal
from app.models import User, Post
from app.schemas import DashboardData, UserStats
from app.routes.auth import get_current_user

router = APIRouter(prefix="/api", tags=["dashboard"])

# Dependency to get DB session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def calculate_user_stats(user: User) -> UserStats:
    """Function demonstrating data processing"""
    # Ensure posts are loaded
    user_posts = user.posts
    post_count = len(user_posts)

    if not post_count:
        return UserStats(post_count=0, avg_post_length=0, longest_post=0, total_characters=0)

    post_lengths = [len(post.content) for post in user_posts]
    total_characters = sum(post_lengths)
    avg_length = total_characters / post_count
    longest_post = max(post_lengths)

    return UserStats(
        post_count=post_count,
        avg_post_length=round(avg_length, 2),
        longest_post=longest_post,
        total_characters=total_characters
    )

@router.get("/dashboard", response_model=DashboardData)
def dashboard(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Dashboard showing user's posts and feed"""
    # Get user's posts, sorted by timestamp
    user_posts = sorted(current_user.posts, key=lambda p: p.timestamp, reverse=True)

    # Get all posts for feed
    all_posts = db.query(Post).options(joinedload(Post.author)).order_by(Post.timestamp.desc()).limit(20).all()

    # Calculate user stats
    stats = calculate_user_stats(current_user)

    return DashboardData(user_posts=user_posts, all_posts=all_posts, stats=stats)
