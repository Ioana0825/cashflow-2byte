"""Password hashing (bcrypt), JWT tokens and the current-user dependency.

The token is read from the Authorization header (Postman, /docs)
or from the httpOnly cookie (React app).
"""

from datetime import datetime, timedelta, timezone

import bcrypt
from fastapi import Depends, HTTPException, Request, Response, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
import jwt  # PyJWT
from sqlalchemy.orm import Session

from app.config import (
    AUTH_COOKIE_NAME,
    COOKIE_SECURE,
    JWT_ALGORITHM,
    JWT_EXPIRE_MINUTES,
    JWT_SECRET,
)
from app.database import get_db
from app.models import User

# Fail fast on a missing or weak secret
if not JWT_SECRET:
    raise RuntimeError("JWT_SECRET is missing. Add it to backend/.env (see .env.example).")

if len(JWT_SECRET) < 32:
    raise RuntimeError(
        "JWT_SECRET is too short. Generate one with: "
        'python -c "import secrets; print(secrets.token_hex(32))"'
    )


# ---------------------------------------------------------------- passwords

BCRYPT_MAX_BYTES = 72  # bcrypt ignores (v5: rejects) anything longer


def hash_password(password: str) -> str:
    hashed = bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt())
    return hashed.decode("utf-8")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    password_bytes = plain_password.encode("utf-8")
    if len(password_bytes) > BCRYPT_MAX_BYTES:
        return False
    return bcrypt.checkpw(password_bytes, hashed_password.encode("utf-8"))


# Checked for unknown emails so login timing doesn't reveal which accounts exist
DUMMY_PASSWORD_HASH = hash_password("not-a-real-password-just-for-timing")


# ---------------------------------------------------------------- JWT tokens


def create_access_token(user_id: int) -> str:
    expire = datetime.now(timezone.utc) + timedelta(minutes=JWT_EXPIRE_MINUTES)
    payload = {
        "sub": str(user_id),
        "exp": expire,
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


def decode_access_token(token: str) -> int | None:
    """User id from a token, or None if invalid/expired."""
    try:
        # Fixed algorithm list blocks "alg: none" tricks
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return int(payload["sub"])
    except (jwt.InvalidTokenError, KeyError, ValueError):
        return None


# ---------------------------------------------------------------- login cookie


def set_auth_cookie(response: Response, token: str) -> None:
    response.set_cookie(
        key=AUTH_COOKIE_NAME,
        value=token,
        max_age=JWT_EXPIRE_MINUTES * 60,
        httponly=True,  # not readable by JavaScript (XSS)
        samesite="strict",  # not sent by other sites (CSRF)
        secure=COOKIE_SECURE,
        path="/api",
    )


def clear_auth_cookie(response: Response) -> None:
    """Delete the login cookie (same options as when it was set)."""
    response.delete_cookie(
        key=AUTH_COOKIE_NAME,
        path="/api",
        httponly=True,
        samesite="strict",
        secure=COOKIE_SECURE,
    )


# ---------------------------------------------------------------- current user

# auto_error=False: a missing header falls back to the cookie
bearer_scheme = HTTPBearer(auto_error=False)


def get_current_user(
    request: Request,
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> User:
    """Dependency: the logged-in User, or 401."""
    unauthorized = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Not authenticated. Please log in again.",
        headers={"WWW-Authenticate": "Bearer"},
    )

    if credentials is not None:
        token = credentials.credentials
    else:
        token = request.cookies.get(AUTH_COOKIE_NAME)

    if not token:
        raise unauthorized

    user_id = decode_access_token(token)
    if user_id is None:
        raise unauthorized

    # The user may have been deleted since the token was issued
    user = db.get(User, user_id)
    if user is None:
        raise unauthorized

    return user
