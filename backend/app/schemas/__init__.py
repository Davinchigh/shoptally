"""Pydantic shapes for API requests and responses, grouped by job.

Import from app.schemas as before. The files beside this one hold the groups.
"""

from .auth import Register, ShopOut, Token
from .products import ProductIn, ProductOut, ProductUpdate, Restock
from .reconciliation import ExceptionOut, MatchOut, ReconciliationOut
from .reports import DailySummary
from .sales import SaleIn, SaleItemIn, SaleItemOut, SaleOut

__all__ = [
    "DailySummary",
    "ExceptionOut",
    "MatchOut",
    "ProductIn",
    "ProductOut",
    "ProductUpdate",
    "ReconciliationOut",
    "Register",
    "Restock",
    "SaleIn",
    "SaleItemIn",
    "SaleItemOut",
    "SaleOut",
    "ShopOut",
    "Token",
]
