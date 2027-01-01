"""Check an uploaded MoMo statement against the shop's recorded MoMo sales.

Parsing and matching stay in statement.py and reconcile.py. This module owns
the upload limits, the date window, and the totals the Reconcile screen shows.
"""

from datetime import datetime, timedelta

from sqlalchemy.orm import Session

from ..config import get_settings
from ..errors import AppError
from ..models import Sale, Shop
from ..repositories import sales as sales_repo
from ..schemas import ExceptionOut, MatchOut, ReconciliationOut
from .reconcile import MomoSale, reconcile
from .statement import StatementError, StatementRow, parse_statement

MAX_BYTES = 2 * 1024 * 1024
MAX_ROWS = 5_000  # a busy shop does a few hundred MoMo payments a day


def decode_statement(raw: bytes) -> str:
    """Read the upload as text. UTF-8 first, then Latin-1 for older exports."""
    if len(raw) > MAX_BYTES:
        raise AppError(413, "Statement is larger than 2 MB")
    try:
        return raw.decode("utf-8")
    except UnicodeDecodeError:
        return raw.decode("latin-1")


def unique_received_pesewas(rows: list[StatementRow]) -> int:
    """Add statement amounts, counting a repeated transaction ID only once."""
    seen: set[str] = set()
    received = 0
    for row in rows:
        if row.transaction_id not in seen:
            seen.add(row.transaction_id)
            received += row.amount_pesewas
    return received


def statement_period(rows: list[StatementRow]) -> tuple[datetime | None, datetime | None]:
    """Whole days covered by the statement, from midnight of the first day to the last second of the last."""
    first = min((r.timestamp for r in rows), default=None)
    last = max((r.timestamp for r in rows), default=None)
    start = first.replace(hour=0, minute=0, second=0, microsecond=0) if first else None
    end = last.replace(hour=23, minute=59, second=59, microsecond=0) if last else None
    return start, end


def load_momo_sales(db: Session, shop: Shop, start: datetime | None, end: datetime | None, window_minutes: int) -> list[Sale]:
    """MoMo sales on the statement days, padded by the match window so a late payment still finds its sale."""
    if not (start and end):
        return []
    pad = timedelta(minutes=window_minutes)
    return sales_repo.list_momo_between(db, shop.id, start - pad, end + pad)


def reconcile_upload(db: Session, shop: Shop, raw: bytes) -> ReconciliationOut:
    """Parse the file, match it to this shop's MoMo sales, and return totals and flags."""
    text = decode_statement(raw)
    try:
        rows, skipped = parse_statement(text)
    except StatementError as exc:
        raise AppError(422, str(exc)) from None
    if len(rows) > MAX_ROWS:
        raise AppError(413, f"Statement has {len(rows)} payments; upload at most {MAX_ROWS} at a time")

    window = get_settings().match_window_minutes
    # A statement covers whole days, so compare against every MoMo sale on those days.
    start, end = statement_period(rows)
    sales = load_momo_sales(db, shop, start, end, window)

    result = reconcile(
        [MomoSale(s.id, s.total_pesewas, s.created_at, s.momo_reference) for s in sales],
        rows,
        window_minutes=window,
    )
    received = unique_received_pesewas(rows)
    expected = sum(s.total_pesewas for s in sales)
    return ReconciliationOut(
        period_start=start,
        period_end=end,
        statement_rows=len(rows),
        skipped_rows=skipped,
        momo_sales_count=len(sales),
        expected_pesewas=expected,
        received_pesewas=received,
        matched_pesewas=result.matched_pesewas,
        difference_pesewas=received - expected,
        matches=[MatchOut(**m.__dict__) for m in result.matches],
        exceptions=[ExceptionOut(**e.__dict__) for e in result.exceptions],
    )
