"""Request and response shapes for recording and listing sales."""

from datetime import UTC, datetime, timedelta

from pydantic import BaseModel, ConfigDict, Field, field_validator

from ..models import PaymentMethod


class SaleItemIn(BaseModel):
    """One line on a sale. The server looks up the price; the client does not send it."""

    product_id: int
    quantity: int = Field(gt=0, le=10_000)


class SaleIn(BaseModel):
    """A sale as the till sends it. created_at is only for a forgotten sale."""

    items: list[SaleItemIn] = Field(min_length=1)
    payment_method: PaymentMethod
    momo_reference: str | None = Field(default=None, max_length=80)
    customer_phone: str | None = Field(default=None, max_length=20)
    created_at: datetime | None = None  # lets a shop back-fill a sale it forgot to record

    @field_validator("created_at")
    @classmethod
    def sane_back_fill(cls, v: datetime | None) -> datetime | None:
        """Store naive UTC, and only allow back-filling within the last 31 days."""
        if v is None:
            return None
        if v.tzinfo is not None:
            v = v.astimezone(UTC)
        v = v.replace(tzinfo=None)
        now = datetime.now(UTC).replace(tzinfo=None)
        if v > now + timedelta(minutes=5):
            raise ValueError("A sale can't be dated in the future")
        if v < now - timedelta(days=31):
            raise ValueError("You can only back-fill sales from the last 31 days")
        return v

    @field_validator("momo_reference")
    @classmethod
    def strip_reference(cls, v: str | None) -> str | None:
        """Treat a blank MoMo reference as missing, so matching does not see empty IDs."""
        v = (v or "").strip()
        return v or None


class SaleItemOut(BaseModel):
    """One sold line, with the price that was charged at the time."""

    model_config = ConfigDict(from_attributes=True)
    product_id: int
    quantity: int
    unit_price_pesewas: int


class SaleOut(BaseModel):
    """A saved sale, including the server-priced total."""

    model_config = ConfigDict(from_attributes=True)
    id: int
    payment_method: PaymentMethod
    momo_reference: str | None
    customer_phone: str | None
    total_pesewas: int
    created_at: datetime
    items: list[SaleItemOut]
