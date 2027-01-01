"""Product catalogue rules: add, edit, restock, and the low-stock flag.

Every lookup is scoped to the signed-in shop. A product from another shop is
reported as missing, so one shop cannot probe another shop's ids.
"""

from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..errors import AppError
from ..models import MovementKind, Product, Shop, StockMovement
from ..repositories import products as products_repo
from ..repositories import stock as stock_repo
from ..schemas import ProductIn, ProductOut, ProductUpdate, Restock


def to_out(product: Product) -> ProductOut:
    """Turn a product row into the API shape, including whether it is running low."""
    out = ProductOut.model_validate(product)
    out.low_stock = product.stock <= product.reorder_level
    return out


def get_owned(db: Session, shop: Shop, product_id: int) -> Product:
    """Return this shop's product, or raise if it is missing or belongs to someone else."""
    product = products_repo.get(db, product_id)
    if product is None or product.shop_id != shop.id:
        raise AppError(404, "Product not found")
    return product


def list_products(db: Session, shop: Shop) -> list[ProductOut]:
    """List the signed-in shop's products."""
    return [to_out(p) for p in products_repo.list_for_shop(db, shop.id)]


def create_product(db: Session, shop: Shop, body: ProductIn) -> ProductOut:
    """Add a product. Opening stock, if any, is written to the movement log."""
    product = Product(shop_id=shop.id, **body.model_dump())
    product.sku = product.sku.strip().upper()
    products_repo.add(db, product)
    try:
        db.flush()
    except IntegrityError:
        db.rollback()
        raise AppError(409, f"SKU {product.sku} already exists") from None
    if product.stock:
        stock_repo.add_movement(
            db, StockMovement(product_id=product.id, kind=MovementKind.restock, change=product.stock, note="opening stock")
        )
    db.commit()
    return to_out(product)


def update_product(db: Session, shop: Shop, product_id: int, body: ProductUpdate) -> ProductOut:
    """Change name, price or warning level. SKU and stock are not edited here."""
    product = get_owned(db, shop, product_id)
    for key, value in body.model_dump(exclude_unset=True).items():
        setattr(product, key, value)
    db.commit()
    return to_out(product)


def restock(db: Session, shop: Shop, product_id: int, body: Restock) -> ProductOut:
    """Add stock and record the movement."""
    product = get_owned(db, shop, product_id)
    product.stock += body.quantity
    stock_repo.add_movement(
        db, StockMovement(product_id=product.id, kind=MovementKind.restock, change=body.quantity, note=body.note)
    )
    db.commit()
    return to_out(product)
