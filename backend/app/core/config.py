"""
Application Configuration.

All environment variables and app-level constants are defined here.
Values are loaded from a .env file if present (via python-dotenv).
"""

import os
from dotenv import load_dotenv

load_dotenv()

class Settings:
    # --- App Metadata ---
    APP_TITLE       = "Intelligent Employee Analytics API"
    APP_VERSION     = "1.0.0"
    APP_DESCRIPTION = (
        "A high-performance FastAPI backend providing AI-driven call analysis, "
        "employee management, and secure role-based authentication."
    )

    # --- Database ---
    # Defaults to a local SQLite file (db.sqlite3) next to the backend root
    BASE_DIR     = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    DATABASE_URL = os.getenv("DATABASE_URL", f"sqlite:///{os.path.join(BASE_DIR, 'db.sqlite3')}")

    # --- JWT Authentication ---
    # IMPORTANT: Override SECRET_KEY with a strong random value in production!
    SECRET_KEY                  = os.getenv("SECRET_KEY", "f7a3b9c1d4e8f2a6b0c5d9e3f1a7b4c8d2e6f0a3b7c1d5e9f2a8b3c7d0e4f6")
    ALGORITHM                   = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "120"))

    # --- CORS ---
    # List of frontend origins allowed to make cross-origin requests
    CORS_ORIGINS: list[str] = [
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:5175",
        "http://127.0.0.1:5175",
    ]

    # --- Super Admin Auto-Seed ---
    # Credentials for the first admin account created on startup
    SUPER_ADMIN_EMAIL    = os.getenv("SUPER_ADMIN_EMAIL", "azizlatrache5@gmail.com")
    SUPER_ADMIN_PASSWORD = os.getenv("SUPER_ADMIN_PASSWORD", "aziz1234")


settings = Settings()
