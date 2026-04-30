from fastapi import Request
from fastapi.responses import RedirectResponse
from sqlalchemy import text
from database import AsyncSessionLocal


async def handle_redirections(request: Request, call_next):
    if request.method == "GET":
        async with AsyncSessionLocal() as db:
            result = await db.execute(
                text("SELECT new_url FROM url_redirects WHERE old_url = :url"),
                {"url": request.url.path},
            )
            row = result.fetchone()
            if row:
                return RedirectResponse(url=row.new_url, status_code=301)
    return await call_next(request)
