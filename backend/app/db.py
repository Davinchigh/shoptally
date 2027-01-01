"""Database engine and request sessions. Sale rules do not live here."""

import os
from collections.abc import Iterator

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker
from sqlalchemy.pool import NullPool

from .config import get_settings


class Base(DeclarativeBase):
    """Parent class for every table model."""

    pass


def make_engine(url: str):
    """Build an engine for SQLite, MySQL or Postgres, with the right pool for each host."""
    kwargs = {"pool_pre_ping": True}
    if url.startswith("sqlite"):
        kwargs["connect_args"] = {"check_same_thread": False}
    elif os.environ.get("VERCEL"):
        # Serverless: each function instance is short-lived, so let the database's own pooler hold connections.
        kwargs["poolclass"] = NullPool
    return create_engine(url, **kwargs)


engine = make_engine(get_settings().sqlalchemy_url)
SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)


def get_db() -> Iterator[Session]:
    """Give a request its own session, and close it when the request ends."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
