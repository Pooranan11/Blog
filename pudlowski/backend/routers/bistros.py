from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, text
from typing import Optional
from database import get_db
from models import Bistro
from schemas import BistroOut, BistroDetail, BistroSlug, PaginatedBistros

router = APIRouter(prefix="/api/bistros", tags=["bistros"])


@router.get("/featured", response_model=list[BistroOut])
async def get_featured(db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Bistro).where(Bistro.is_featured == True).order_by(Bistro.rating.desc()).limit(10)
    )
    return result.scalars().all()


@router.get("/all-slugs", response_model=list[BistroSlug])
async def get_all_slugs(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Bistro.slug, Bistro.updated_at))
    return [{"slug": row.slug, "updated_at": row.updated_at} for row in result.all()]


@router.get("", response_model=PaginatedBistros)
async def list_bistros(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=50),
    arrondissement: Optional[int] = None,
    cuisine_type: Optional[str] = None,
    price_range: Optional[int] = None,
    rating_min: Optional[float] = None,
    sort: Optional[str] = Query("rating_desc", pattern="^(rating_desc|name_asc|newest)$"),
    db: AsyncSession = Depends(get_db),
):
    q = select(Bistro)

    if arrondissement is not None:
        q = q.where(Bistro.arrondissement == arrondissement)
    if cuisine_type is not None:
        q = q.where(Bistro.cuisine_type == cuisine_type)
    if price_range is not None:
        q = q.where(Bistro.price_range == price_range)
    if rating_min is not None:
        q = q.where(Bistro.rating >= rating_min)

    if sort == "name_asc":
        q = q.order_by(Bistro.name.asc())
    elif sort == "newest":
        q = q.order_by(Bistro.created_at.desc())
    else:
        q = q.order_by(Bistro.rating.desc())

    total_result = await db.execute(select(func.count()).select_from(q.subquery()))
    total = total_result.scalar_one()

    q = q.offset((page - 1) * limit).limit(limit)
    result = await db.execute(q)
    items = result.scalars().all()

    return {
        "items": items,
        "total": total,
        "page": page,
        "pages": (total + limit - 1) // limit,
    }


@router.get("/{slug}", response_model=BistroDetail)
async def get_bistro(slug: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Bistro).where(Bistro.slug == slug))
    bistro = result.scalar_one_or_none()
    if bistro is None:
        raise HTTPException(status_code=404, detail="Bistro introuvable")

    similar_result = await db.execute(
        select(Bistro)
        .where(Bistro.id != bistro.id)
        .where(
            (Bistro.arrondissement == bistro.arrondissement) | (Bistro.cuisine_type == bistro.cuisine_type)
        )
        .order_by(Bistro.rating.desc())
        .limit(5)
    )
    similar = similar_result.scalars().all()

    bistro_dict = {c.name: getattr(bistro, c.name) for c in bistro.__table__.columns}
    bistro_dict["similar"] = similar
    return bistro_dict
