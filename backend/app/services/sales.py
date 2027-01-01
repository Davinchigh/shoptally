"""Record a sale and list past sales.

The server prices every line from the product table. Stock is locked, checked
and reduced in the same transaction, so a sale cannot oversell.
"""

from datetime import datetime

from sqlalchemy.orm import Session

from ..errors import AppError
from ..models import MovementKind, PaymentMethod, Sale, SaleItem, Shop, StockMovement, utcnow
from ..repositories import products as products_repo
from ..repositories import sales as sales_repo
from ..repositories import stock as stock_repo
from ..schemas import SaleIn


def combine_quantities(items: list) -> dict[int, int]:
    """Add up quantities when the same product appears on more than one line."""
    wanted: dict[int, int] = {}
    for item in items:
        wanted[item.product_id] = wanted.get(item.product_id, 0) + item.quantity
    return wanted


def record_sale(db: Session, shop: Shop, body: SaleIn) -> Sale:
    """Price, check stock, save the sale, and write the stock movements."""
    if body.payment_method == PaymentMethod.cash and body.momo_reference:
        raise AppError(422, "A cash sale cannot have a MoMo reference")

    # Lock the rows we are about to change so two tills cannot oversell the same item.
    ids = sorted({i.product_id for i in body.items})
    products = products_repo.lock_for_sale(db, shop.id, ids)
    missing = [i for i in ids if i not in products]
    if missing:
        raise AppError(404, f"Unknown product id(s): {missing}")

    wanted = combine_quantities(body.items)
    short = [
        f"{products[pid].name} (have {products[pid].stock}, need {qty})"
        for pid, qty in wanted.items()
        if products[pid].stock < qty
    ]
    if short:
        raise AppError(409, "Not enough stock: " + "; ".join(short))

    sale = Sale(
        shop_id=shop.id,
        payment_method=body.payment_method,
        momo_reference=body.momo_reference,
        customer_phone=body.customer_phone,
        total_pesewas=0,
        created_at=body.created_at or utcnow(),
    )
    total = 0
    for pid, qty in wanted.items():
        product = products[pid]
        product.stock -= qty
        # Price times quantity stays in whole pesewas, so the receipt total cannot drift.
        total += product.price_pesewas * qty
        sale.items.append(SaleItem(product_id=pid, quantity=qty, unit_price_pesewas=product.price_pesewas))
    sale.total_pesewas = total
    sales_repo.add(db, sale)
    db.flush()
    for pid, qty in wanted.items():
        stock_repo.add_movement(db, StockMovement(product_id=pid, kind=MovementKind.sale, change=-qty, note=f"sale #{sale.id}"))
    db.commit()
    return sale


def list_sales(
    db: Session,
    shop: Shop,
    start: datetime | None = None,
    end: datetime | None = None,
    limit: int = 100,
) -> list[Sale]:
    """List this shop's sales, optionally inside a time range."""
    return sales_repo.list_for_shop(db, shop.id, start=start, end=end, limit=limit)
