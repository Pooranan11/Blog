from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from typing import Optional
from database import get_db
from models import Bistro
from schemas import SearchResult, BistroOut

router = APIRouter(prefix="/api/search", tags=["search"])


@router.get("", response_model=SearchResult)
async def search(
    q: str = Query(..., min_length=1, max_length=200),
    arrondissement: Optional[int] = None,
    limit: int = Query(20, ge=1, le=50),
    db: AsyncSession = Depends(get_db),
):
    base_filters = []
    if arrondissement is not None:
        base_filters.append(Bistro.arrondissement == arrondissement)

    fts_query = select(Bistro).where(
        Bistro.search_vector.op("@@")(func.plainto_tsquery("french", func.unaccent(q))),
        *base_filters,
    ).order_by(
        func.ts_rank(Bistro.search_vector, func.plainto_tsquery("french", func.unaccent(q))).desc()
    ).limit(limit)

    result = await db.execute(fts_query)
    items = result.scalars().all()

    if not items:
        trgm_query = select(Bistro).where(
            Bistro.name.op("%%")(q),
            *base_filters,
        ).order_by(Bistro.rating.desc()).limit(limit)
        result = await db.execute(trgm_query)
        items = result.scalars().all()

    return {"results": items, "total": len(items), "query": q}
