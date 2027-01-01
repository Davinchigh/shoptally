"""Request and response shapes for products, restocks, and low stock."""

from pydantic import BaseModel, ConfigDict, Field


class ProductIn(BaseModel):
    """New product. Price is whole pesewas, never a float."""

    name: str = Field(min_length=1, max_length=120)
    sku: str = Field(min_length=1, max_length=60)
    price_pesewas: int = Field(gt=0)
    stock: int = Field(ge=0, default=0)
    reorder_level: int = Field(ge=0, default=5)


class ProductUpdate(BaseModel):
    """Partial product edit. Unset fields are left as they are."""

    name: str | None = Field(default=None, min_length=1, max_length=120)
    price_pesewas: int | None = Field(default=None, gt=0)
    reorder_level: int | None = Field(default=None, ge=0)


class ProductOut(BaseModel):
    """Product as the screens see it, including whether it is running low."""

    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    sku: str
    price_pesewas: int
    stock: int
    reorder_level: int
    low_stock: bool = False


class Restock(BaseModel):
    """Stock coming in. Quantity must be at least one."""

    quantity: int = Field(gt=0, le=100_000)
    note: str | None = Field(default=None, max_length=200)
