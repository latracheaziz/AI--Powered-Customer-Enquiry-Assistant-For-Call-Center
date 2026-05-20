"""
FastAPI application entry point.

On startup (via lifespan):
  1. Creates all database tables from SQLAlchemy models
  2. Seeds the super admin user if not already present
  3. Registers CORS middleware and all route modules
"""

import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine, SessionLocal
from app.core.config import settings
# Import models so SQLAlchemy registers them with Base.metadata before create_all()
from app.models import user, employee, call_record  # noqa: F401
from app.routes import auth, employee, calls

logger = logging.getLogger(__name__)


def seed_super_admin() -> None:
    """
    Ensure the default super admin account exists.
    Skips silently if already seeded — safe to call on every startup.
    Uses a local import to avoid circular dependency issues at module level.
    """
    from app.services.user_service import get_user_by_email, create_user

    db = SessionLocal()
    try:
        # Check by email — if the record exists, nothing to do
        if get_user_by_email(db, settings.SUPER_ADMIN_EMAIL):
            logger.info("Super admin already exists — skipping seed")
            return

        create_user(
            db,
            email=settings.SUPER_ADMIN_EMAIL,
            password=settings.SUPER_ADMIN_PASSWORD,
            role="super_admin",
            full_name="Super Admin",
        )
        logger.info("Super admin seeded: %s", settings.SUPER_ADMIN_EMAIL)
    except Exception as e:
        # Log but don't crash startup — the app can still run without seeding
        logger.error("Failed to seed super admin: %s", e)
    finally:
        db.close()  # always release the connection


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Async context manager for application startup/shutdown.
    Code before 'yield' runs on startup; code after runs on shutdown.
    FastAPI calls this automatically when the server starts/stops.
    """
    # ── Startup ──────────────────────────────────────────────────────────
    # Create all tables defined by SQLAlchemy models (no-op if they exist)
    Base.metadata.create_all(bind=engine)
    seed_super_admin()
    logger.info("App started — tables created, admin seeded")

    yield  # server is running and serving requests here

    # ── Shutdown ─────────────────────────────────────────────────────────
    logger.info("App shutting down")


# ─── Application instance ─────────────────────────────────────────────────────
app = FastAPI(
    title=settings.APP_TITLE,
    version=settings.APP_VERSION,
    description=settings.APP_DESCRIPTION,
    lifespan=lifespan,  # register our startup/shutdown hooks
)

# ─── CORS Middleware ──────────────────────────────────────────────────────────
# Allows the React frontend (running on a different port) to call this API.
# In production, CORS_ORIGINS should be restricted to the exact frontend domain.
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,  # list of allowed frontend origins
    allow_credentials=True,               # needed for cookie-based auth (future use)
    allow_methods=["*"],                  # GET, POST, PUT, DELETE, etc.
    allow_headers=["*"],                  # Authorization, Content-Type, etc.
)

# ─── Route registration ───────────────────────────────────────────────────────
# Each router groups related endpoints under its own prefix (/auth, /employees, /calls)
app.include_router(auth.router)
app.include_router(employee.router)
app.include_router(calls.router)


# ─── Health check endpoint ────────────────────────────────────────────────────
@app.get("/health", tags=["Health"])
def health_check():
    """
    Lightweight endpoint used by load balancers and monitoring tools
    to verify the service is running and responding.
    """
    return {"status": "ok", "version": settings.APP_VERSION}