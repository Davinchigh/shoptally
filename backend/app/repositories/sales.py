"""Load and store sales for one shop."""

from datetime import datetime

from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from ..models import PaymentMethod, Sale


def add(db: Session, sale: Sale) -> None:
    """Stage a new sale. The caller flushes so the sale id can be written on movements."""
    db.add(sale)


def list_for_shop(
    db: Session,
    shop_id: int,
    start: datetime | None = None,
    end: datetime | None = None,
    limit: int = 100,
) -> list[Sale]:
    """Return this shop's sales, newest first, with their items loaded."""
    q = select(Sale).where(Sale.shop_id == shop_id).options(selectinload(Sale.items))
    if start:
        q = q.where(Sale.created_at >= start.replace(tzinfo=None))
    if end:
        q = q.where(Sale.created_at <= end.replace(tzinfo=None))
    return list(db.scalars(q.order_by(Sale.created_at.desc()).limit(limit)).all())


def list_on_day(db: Session, shop_id: int, start: datetime, end: datetime) -> list[Sale]:
    """Sales from start inclusive to end exclusive, used by the daily report."""
    return list(db.scalars(select(Sale).where(Sale.shop_id == shop_id, Sale.created_at >= start, Sale.created_at < end)).all())


def list_momo_between(db: Session, shop_id: int, start: datetime, end: datetime) -> list[Sale]:
    """MoMo sales in a closed time range, used when checking a statement."""
    return list(
        db.scalars(
            select(Sale).where(
                Sale.shop_id == shop_id,
                Sale.payment_method == PaymentMethod.momo,
                Sale.created_at >= start,
                Sale.created_at <= end,
            )
        ).all()
    )
