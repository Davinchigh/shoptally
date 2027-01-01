"""Daily totals and the low-stock list for the Today screen."""

from datetime import datetime, timedelta

from sqlalchemy.orm import Session

from ..errors import AppError
from ..models import PaymentMethod, Shop, utcnow
from ..repositories import products as products_repo
from ..repositories import sales as sales_repo
from ..schemas import DailySummary
from .products import to_out


def parse_day(day: str | None) -> datetime:
    """Turn YYYY-MM-DD into midnight UTC, or use today when no day is given."""
    try:
        return datetime.strptime(day, "%Y-%m-%d") if day else utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    except ValueError:
        raise AppError(422, "day must look like 2026-11-06") from None


def daily_summary(db: Session, shop: Shop, day: str | None = None) -> DailySummary:
    """Add up one day's cash and MoMo sales, and list products that are running low."""
    start = parse_day(day)
    sales = sales_repo.list_on_day(db, shop.id, start, start + timedelta(days=1))
    cash = sum(s.total_pesewas for s in sales if s.payment_method == PaymentMethod.cash)
    momo = sum(s.total_pesewas for s in sales if s.payment_method == PaymentMethod.momo)
    low = products_repo.list_low_stock(db, shop.id)
    return DailySummary(
        date=start.date().isoformat(),
        sales_count=len(sales),
        cash_pesewas=cash,
        momo_pesewas=momo,
        total_pesewas=cash + momo,
        low_stock=[to_out(p) for p in low],
    )
