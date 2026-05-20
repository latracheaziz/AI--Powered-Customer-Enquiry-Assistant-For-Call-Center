"""
Standalone script to manually create the super admin user.
The super admin is also auto-seeded on application startup via main.py.

Usage:
    python creat_super_admin.py
"""

from app.database import Base, engine, SessionLocal
from app.models.user import User  # noqa: F401 — registers the table
from app.services.user_service import create_user, get_user_by_email
from app.core.config import settings


def main():
    # Ensure database tables exist before querying
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        admin = get_user_by_email(db, settings.SUPER_ADMIN_EMAIL)
        if admin:
            print(f"Super admin already exists: {admin.email} (role={admin.role})")
        else:
            user = create_user(
                db,
                email=settings.SUPER_ADMIN_EMAIL,
                password=settings.SUPER_ADMIN_PASSWORD,
                role="super_admin",
                full_name="Super Admin",
            )
            print(f"Super admin created: {user.email} (role={user.role})")
    finally:
        db.close()


if __name__ == "__main__":
    main()
