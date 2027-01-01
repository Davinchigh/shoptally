"""Create a shop account and sign a shop in.

Login failures are counted per email so a guessed password cannot be tried
without limit. The lock lives in throttle.py.
"""

from sqlalchemy.orm import Session

from .. import throttle
from ..errors import AppError
from ..models import Shop
from ..repositories import shops as shops_repo
from ..schemas import Register, Token
from ..security import create_token, hash_password, verify_password


def register(db: Session, body: Register) -> Token:
    """Create a shop if the email is free, then return a sign-in token."""
    email = body.email.lower()
    if shops_repo.get_by_email(db, email):
        raise AppError(409, "An account with this email already exists")
    shop = Shop(name=body.shop_name.strip(), email=email, password_hash=hash_password(body.password))
    shops_repo.add(db, shop)
    return Token(access_token=create_token(shop.id))


def login(db: Session, email: str, password: str) -> Token:
    """Check the password, or refuse. Repeated failures lock the email for a while."""
    email = email.lower()
    wait = throttle.seconds_locked(email)
    if wait:
        raise AppError(
            429,
            f"Too many wrong passwords. Try again in {wait // 60 + 1} minutes.",
            headers={"Retry-After": str(wait)},
        )
    shop = shops_repo.get_by_email(db, email)
    if shop is None or not verify_password(password, shop.password_hash):
        throttle.record_failure(email)
        raise AppError(401, "Wrong email or password")
    throttle.clear(email)
    return Token(access_token=create_token(shop.id))
