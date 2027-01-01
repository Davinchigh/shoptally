"""Request and response shapes for sign up, sign in, and the shop profile."""

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class Register(BaseModel):
    """New shop account. The password is hashed before it is stored."""

    shop_name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class Token(BaseModel):
    """Bearer token returned after a successful register or login."""

    access_token: str
    token_type: str = "bearer"


class ShopOut(BaseModel):
    """Public shop profile. The password hash is never included."""

    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    email: str
