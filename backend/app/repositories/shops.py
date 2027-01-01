"""Look up and store shop accounts."""

from sqlalchemy import select
from sqlalchemy.orm import Session

from ..models import Shop


def get_by_email(db: Session, email: str) -> Shop | None:
    """Return the shop with this email, or None. Email is stored in lowercase."""
    return db.scalar(select(Shop).where(Shop.email == email))


def get_by_id(db: Session, shop_id: int) -> Shop | None:
    """Return the shop with this id, or None if the token points at a deleted shop."""
    return db.get(Shop, shop_id)


def add(db: Session, shop: Shop) -> Shop:
    """Insert a new shop and commit so the new id is available for the token."""
    db.add(shop)
    db.commit()
    return shop
