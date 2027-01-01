"""Upload a MoMo statement and return matches and flags."""

from fastapi import APIRouter, Depends, File, UploadFile
from sqlalchemy.orm import Session

from ..db import get_db
from ..models import Shop
from ..schemas import ReconciliationOut
from ..security import current_shop
from ..services.reconciliation import MAX_BYTES, reconcile_upload

router = APIRouter(prefix="/api/reconciliation", tags=["reconciliation"])


@router.post("", response_model=ReconciliationOut)
async def reconcile_statement(
    file: UploadFile = File(..., description="MoMo statement exported as CSV"),
    shop: Shop = Depends(current_shop),
    db: Session = Depends(get_db),
):
    """Read the CSV once, match payments to sales, and throw the file away."""
    raw = await file.read(MAX_BYTES + 1)
    return reconcile_upload(db, shop, raw)
