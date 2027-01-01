"""Record a sale and list past sales."""

from datetime import datetime

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from ..db import get_db
from ..models import Shop
from ..schemas import SaleIn, SaleOut
from ..security import current_shop
from ..services import sales as sales_service

router = APIRouter(prefix="/api", tags=["sales"])


@router.post("/sales", response_model=SaleOut, status_code=status.HTTP_201_CREATED)
def record_sale(body: SaleIn, shop: Shop = Depends(current_shop), db: Session = Depends(get_db)):
    """Save a sale. Prices and stock checks happen on the server."""
    return sales_service.record_sale(db, shop, body)


@router.get("/sales", response_model=list[SaleOut])
def list_sales(
    start: datetime | None = None,
    end: datetime | None = None,
    limit: int = Query(100, ge=1, le=500),
    shop: Shop = Depends(current_shop),
    db: Session = Depends(get_db),
):
    """List this shop's sales, newest first."""
    return sales_service.list_sales(db, shop, start=start, end=end, limit=limit)
