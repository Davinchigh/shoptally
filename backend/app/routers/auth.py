"""Sign up, sign in, and the current shop profile."""

from fastapi import APIRouter, Depends, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from ..db import get_db
from ..models import Shop
from ..schemas import Register, ShopOut, Token
from ..security import current_shop
from ..services import auth as auth_service

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/register", response_model=Token, status_code=status.HTTP_201_CREATED)
def register(body: Register, db: Session = Depends(get_db)) -> Token:
    """Create a shop and return a token so the owner is signed in straight away."""
    return auth_service.register(db, body)


@router.post("/login", response_model=Token)
def login(form: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)) -> Token:
    """Exchange email and password for a token. The form field is named username."""
    return auth_service.login(db, form.username, form.password)


@router.get("/me", response_model=ShopOut)
def me(shop: Shop = Depends(current_shop)) -> Shop:
    """Return the signed-in shop."""
    return shop
