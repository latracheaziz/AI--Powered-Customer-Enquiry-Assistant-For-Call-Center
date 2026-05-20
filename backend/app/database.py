"""
Database connection and session management.

Configures SQLAlchemy to connect to the SQLite database,
and exposes the engine, session factory, and declarative Base.
"""

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from app.core.config import settings

# 'check_same_thread=False' is required for SQLite with FastAPI's concurrent requests
engine = create_engine(settings.DATABASE_URL, connect_args={"check_same_thread": False})

# Session factory — each request gets its own session
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base class that all SQLAlchemy models inherit from
Base = declarative_base()
