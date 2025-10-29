from pydantic import BaseModel, EmailStr, Field, computed_field
from datetime import datetime
from typing import List, Optional


class UserBase(BaseModel):
    username: str
    email: str


class UserLogin(BaseModel):
    username: str
    password: str

class UserCreate(UserBase):
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class User(UserBase):
    id: int
    bio: Optional[str] = None
    profile_pic: Optional[str] = None
    date_joined: datetime
    followers_count: int = 0

    class Config:
        from_attributes = True


class Comment(BaseModel):
    id: int
    content: str
    timestamp: datetime
    author: User

    class Config:
        from_attributes = True


class Post(BaseModel):
    id: int
    content: str
    image_url: Optional[str] = None
    timestamp: datetime
    author: Optional[User] = None
    comments: List[Comment] = []
    like_count: int = 0
    is_liked_by_current_user: bool = False

    @computed_field(alias="image_url")
    @property
    def image_url_full(self) -> Optional[str]:
        return f"static/uploads/posts/{self.image_url}" if self.image_url else None

    class Config:
        from_attributes = True

class UserWithPosts(User):
    posts: List[Post] = []
    followers_count: int = 0
    following_count: int = 0
    is_following: bool = False

    @computed_field(alias="profile_pic")
    @property
    def profile_pic_full(self) -> Optional[str]:
        return f"static/uploads/profile_pics/{self.profile_pic}" if self.profile_pic else None
    
    class Config:
        from_attributes = True


class Stats(BaseModel):
    name: str
    version: str
    users: int
    posts: int
    recent_posts: List[Post]


class UserStats(BaseModel):
    post_count: int
    avg_post_length: float
    longest_post: int
    total_characters: int


class DashboardData(BaseModel):
    user_posts: List[Post]
    all_posts: List[Post]
    stats: UserStats
