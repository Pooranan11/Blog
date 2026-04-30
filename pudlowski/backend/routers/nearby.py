from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text
from database import get_db
from schemas import BistroWithDistance

router = APIRouter(prefix="/api/nearby", tags=["nearby"])


@router.get("", response_model=list[BistroWithDistance])
async def nearby(
    lat: float = Query(...),
    lng: float = Query(...),
    radius_km: float = Query(1.0, gt=0, le=10.0),
    db: AsyncSession = Depends(get_db),
):
    if not (48.7 <= lat <= 49.0) or not (2.1 <= lng <= 2.6):
        raise HTTPException(status_code=422, detail="Coordonnées hors de Paris")

    sql = text("""
        SELECT
            id, name, slug, description, address, arrondissement, quartier,
            latitude, longitude, cuisine_type, price_range, rating,
            review_text, is_featured, created_at, updated_at,
            ST_Distance(geom::geography, ST_SetSRID(ST_MakePoint(:lng, :lat), 4326)::geography) AS distance_m
        FROM bistros
        WHERE geom IS NOT NULL
          AND ST_DWithin(
                geom::geography,
                ST_SetSRID(ST_MakePoint(:lng, :lat), 4326)::geography,
                :radius_m
              )
        ORDER BY distance_m ASC
        LIMIT 50
    """)

    result = await db.execute(sql, {"lat": lat, "lng": lng, "radius_m": radius_km * 1000})
    rows = result.mappings().all()
    return [dict(row) for row in rows]
