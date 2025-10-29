# backend/app/main.py
from fastapi import FastAPI
import os
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.database import Base, engine
from app.routes import home, auth, dashboard, posts, users


app = FastAPI(title="FastBook API", version="1.0")


allowed_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://192.168.8.75:5173"
]

if "FRONTEND_URL" in os.environ:
    # Ensure we don't add a duplicate if it's already in the list
    if os.environ["FRONTEND_URL"] not in allowed_origins:
        allowed_origins.append(os.environ["FRONTEND_URL"])

# Allow React frontend access CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount the static directory to serve images
app.mount("/static", StaticFiles(directory="static"), name="static") 

# Create database tables
Base.metadata.create_all(bind=engine)

# Include routes
app.include_router(home.router)
app.include_router(auth.router)
app.include_router(dashboard.router)
app.include_router(posts.router)
app.include_router(users.router)

@app.get("/")
def root():
    return {"message": "Welcome to FastBook API"}
