"""Daily sales totals for the Today screen."""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..db import get_db
from ..models import Shop
from ..schemas import DailySummary
from ..security import current_shop
from ..services import reports as reports_service

router = APIRouter(prefix="/api", tags=["reports"])


@router.get("/reports/daily", response_model=DailySummary)
def daily_summary(day: str | None = None, shop: Shop = Depends(current_shop), db: Session = Depends(get_db)):
    """Totals and low stock for one day. day looks like 2026-11-06."""
    return reports_service.daily_summary(db, shop, day)
