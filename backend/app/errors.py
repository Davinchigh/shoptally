"""Errors raised by services when a shop rule refuses the request.

Routes do not catch these one by one. The handler in main.py turns them into
the same JSON body the API already returned: {"detail": "..."}.
"""

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse


class AppError(Exception):
    """A refused request, with the HTTP status and message the client should see."""

    def __init__(self, status_code: int, detail: str, headers: dict[str, str] | None = None) -> None:
        self.status_code = status_code
        self.detail = detail
        self.headers = headers
        super().__init__(detail)


def install_error_handler(app: FastAPI) -> None:
    """Register the AppError handler so services can stay free of HTTPException."""

    @app.exception_handler(AppError)
    async def handle_app_error(_: Request, exc: AppError) -> JSONResponse:
        """Return the same detail JSON FastAPI used before services raised AppError."""
        return JSONResponse(status_code=exc.status_code, content={"detail": exc.detail}, headers=exc.headers)
