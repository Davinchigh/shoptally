"""Response shape for the daily sales and low-stock report."""

from pydantic import BaseModel

from .products import ProductOut


class DailySummary(BaseModel):
    """One day's takings, split by cash and MoMo, plus products that need a restock."""

    date: str
    sales_count: int
    cash_pesewas: int
    momo_pesewas: int
    total_pesewas: int
    low_stock: list[ProductOut]
