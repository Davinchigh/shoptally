"""Load and lock products that belong to one shop."""

from sqlalchemy import select
from sqlalchemy.orm import Session

from ..models import Product


def list_for_shop(db: Session, shop_id: int) -> list[Product]:
    """Return this shop's products, A to Z by name."""
    return list(db.scalars(select(Product).where(Product.shop_id == shop_id).order_by(Product.name)).all())


def get(db: Session, product_id: int) -> Product | None:
    """Return a product by id, without checking which shop owns it."""
    return db.get(Product, product_id)


def lock_for_sale(db: Session, shop_id: int, product_ids: list[int]) -> dict[int, Product]:
    """Lock the named products so two tills cannot sell the same stock at once.

    Ids are expected already sorted, so two sales that share items take the
    locks in the same order and cannot deadlock.
    """
    rows = db.scalars(select(Product).where(Product.id.in_(product_ids), Product.shop_id == shop_id).with_for_update())
    return {p.id: p for p in rows}


def list_low_stock(db: Session, shop_id: int) -> list[Product]:
    """Products at or below their warning level, lowest stock first."""
    return list(
        db.scalars(
            select(Product).where(Product.shop_id == shop_id, Product.stock <= Product.reorder_level).order_by(Product.stock)
        ).all()
    )


def add(db: Session, product: Product) -> None:
    """Stage a new product. The caller flushes so a duplicate SKU can be caught."""
    db.add(product)
