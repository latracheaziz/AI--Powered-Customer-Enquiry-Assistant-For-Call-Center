"""
Dependency injection — database session and authentication guards.

FastAPI resolves these functions automatically via Depends().
They are reused across every route that needs a DB session or an auth check.
"""

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import JWTError
from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models.user import User
from app.core.auth import decode_access_token

# HTTPBearer reads the "Authorization: Bearer <token>" header.
# Declaring it at module level makes the lock icon appear in Swagger UI.
security_scheme = HTTPBearer()


def get_db():
    """
    Yield a database session for the duration of a single request.
    The finally block guarantees the connection is closed even if an
    exception is raised mid-request (prevents connection pool exhaustion).
    """
    db = SessionLocal()
    try:
        yield db       # FastAPI injects this session into the route function
    finally:
        db.close()     # always runs — connection is returned to the pool


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security_scheme),
    db: Session = Depends(get_db),
) -> User:
    """
    Validate the Bearer JWT and return the corresponding User object.

    Steps:
      1. Extract the raw token from the Authorization header.
      2. Decode and verify the JWT signature + expiry.
      3. Pull the 'sub' claim (email) from the payload.
      4. Look up the user in the database.

    Raises HTTP 401 on any failure so the client knows to re-authenticate.
    """
    # Pre-build the error we'll raise on any auth failure —
    # always return the same error to prevent user enumeration attacks
    auth_error = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )

    try:
        # Decode the JWT — raises JWTError if signature invalid or token expired
        payload = decode_access_token(credentials.credentials)
        email: str | None = payload.get("sub")  # "sub" is the standard JWT subject claim
        if not email:
            raise auth_error  # token is valid but missing the expected claim
    except JWTError:
        raise auth_error  # signature mismatch, expiry, or malformed token

    # Confirm the user still exists in the database (could have been deleted)
    user = db.query(User).filter(User.email == email).first()
    if not user:
        raise auth_error
    return user


def require_super_admin(current_user: User = Depends(get_current_user)) -> User:
    """
    Role guard — rejects requests from users who are not super_admin.
    Compose this with get_current_user by using it as a Depends() parameter
    in any route that requires elevated privileges.
    """
    if current_user.role != "super_admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Insufficient permissions — super_admin role required",
        )
    return current_user