"""Auth routes: register, login, logout, me.

The token is set as an httpOnly cookie and also returned in the body (for Postman).
"""

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User
from app.rate_limit import (
    check_login_allowed,
    record_failed_login,
    reset_login_failures,
)
from app.schemas import TokenOut, UserCreate, UserLogin, UserOut
from app.security import (
    DUMMY_PASSWORD_HASH,
    clear_auth_cookie,
    create_access_token,
    get_current_user,
    hash_password,
    set_auth_cookie,
    verify_password,
)

router = APIRouter(prefix="/api/auth", tags=["auth"])


def login_response(user: User, response: Response) -> TokenOut:
    """Issue a token, set the cookie and build the response."""
    token = create_access_token(user.id)
    set_auth_cookie(response, token)
    return TokenOut(token=token, user=user)


@router.post("/register", response_model=TokenOut, status_code=status.HTTP_201_CREATED)
def register(data: UserCreate, response: Response, db: Session = Depends(get_db)):
    """Create a new account. The user is logged in right away."""
    email = data.email.lower()

    if db.query(User).filter(User.email == email).first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    user = User(email=email, hashed_password=hash_password(data.password))
    db.add(user)
    db.commit()
    db.refresh(user)

    return login_response(user, response)


@router.post("/login", response_model=TokenOut)
def login(
    data: UserLogin, request: Request, response: Response, db: Session = Depends(get_db)
):
    """Check email + password, then log the user in."""
    check_login_allowed(request, data.email)

    user = db.query(User).filter(User.email == data.email.lower()).first()

    # Always run one bcrypt check so timing doesn't reveal unknown emails
    hashed = user.hashed_password if user else DUMMY_PASSWORD_HASH
    password_ok = verify_password(data.password, hashed)

    # Same message for wrong email and wrong password
    if user is None or not password_ok:
        record_failed_login(request, data.email)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password.",
        )

    reset_login_failures(request, data.email)
    return login_response(user, response)


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout():
    """Delete the login cookie. Works even if the user is already logged out."""
    response = Response(status_code=status.HTTP_204_NO_CONTENT)
    clear_auth_cookie(response)
    return response


@router.get("/me", response_model=UserOut)
def me(current_user: User = Depends(get_current_user)):
    """Return the logged-in user."""
    return current_user
