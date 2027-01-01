"""Response shapes for a MoMo statement check."""

from datetime import datetime

from pydantic import BaseModel


class MatchOut(BaseModel):
    """A sale that lined up with a statement payment."""

    sale_id: int
    transaction_id: str
    amount_pesewas: int
    method: str  # "reference" or "amount_and_time"
    minutes_apart: float


class ExceptionOut(BaseModel):
    """Something the owner should look at after matching."""

    kind: str  # unrecorded_payment, missing_payment, amount_mismatch, duplicate_transaction
    message: str
    sale_id: int | None = None
    transaction_id: str | None = None
    expected_pesewas: int | None = None
    received_pesewas: int | None = None


class ReconciliationOut(BaseModel):
    """The full result of checking one statement against the shop's MoMo sales."""

    period_start: datetime | None
    period_end: datetime | None
    statement_rows: int
    skipped_rows: list[str]
    momo_sales_count: int
    expected_pesewas: int
    received_pesewas: int
    matched_pesewas: int
    difference_pesewas: int
    matches: list[MatchOut]
    exceptions: list[ExceptionOut]
