"""Unit tests for rules that moved out of the routes.

The API tests still cover the full request path. These cases pin the helpers
so a later route change cannot quietly alter the maths.
"""

from datetime import datetime
from types import SimpleNamespace

import pytest

from app.errors import AppError
from app.services.products import to_out
from app.services.reconciliation import statement_period, unique_received_pesewas
from app.services.reports import parse_day
from app.services.sales import combine_quantities
from app.services.statement import StatementRow


def test_combine_quantities_adds_repeated_product_lines():
    items = [
        SimpleNamespace(product_id=1, quantity=1),
        SimpleNamespace(product_id=1, quantity=2),
        SimpleNamespace(product_id=4, quantity=1),
    ]
    assert combine_quantities(items) == {1: 3, 4: 1}


def test_unique_received_counts_a_duplicate_id_once():
    when = datetime(2026, 11, 5, 14, 0)
    rows = [
        StatementRow("D2", when, 2500, "", ""),
        StatementRow("D2", when, 2500, "", ""),
        StatementRow("A1", when, 4500, "", ""),
    ]
    assert unique_received_pesewas(rows) == 7000


def test_statement_period_covers_whole_days():
    rows = [
        StatementRow("A", datetime(2026, 11, 5, 8, 13), 4500, "", ""),
        StatementRow("B", datetime(2026, 11, 6, 9, 0), 1200, "", ""),
    ]
    start, end = statement_period(rows)
    assert start == datetime(2026, 11, 5, 0, 0, 0)
    assert end == datetime(2026, 11, 6, 23, 59, 59)


def test_statement_period_is_empty_when_there_are_no_rows():
    assert statement_period([]) == (None, None)


def test_parse_day_rejects_a_bad_date():
    with pytest.raises(AppError) as caught:
        parse_day("06-11-2026")
    assert caught.value.status_code == 422
    assert caught.value.detail == "day must look like 2026-11-06"


def test_low_stock_flag_uses_the_warning_level():
    product = SimpleNamespace(id=1, name="Oil", sku="OIL", price_pesewas=3800, stock=4, reorder_level=5)
    assert to_out(product).low_stock is True
    product.stock = 6
    assert to_out(product).low_stock is False
