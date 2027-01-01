"""Append rows to the stock movement log."""

from sqlalchemy.orm import Session

from ..models import StockMovement


def add_movement(db: Session, movement: StockMovement) -> None:
    """Stage a stock movement. Positive change is stock in, negative is stock out."""
    db.add(movement)
