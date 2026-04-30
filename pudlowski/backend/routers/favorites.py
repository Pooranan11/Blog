from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from database import get_db
from models import Favorite, Bistro, User
from schemas import BistroOut
from auth import get_current_user

router = APIRouter(prefix="/api/favorites", tags=["favorites"])


@router.get("", response_model=list[BistroOut])
async def list_favorites(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Bistro)
        .join(Favorite, Favorite.bistro_id == Bistro.id)
        .where(Favorite.user_id == current_user.id)
        .order_by(Favorite.created_at.desc())
    )
    return result.scalars().all()


@router.post("/{bistro_id}", status_code=status.HTTP_201_CREATED)
async def add_favorite(
    bistro_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    bistro = await db.get(Bistro, bistro_id)
    if not bistro:
        raise HTTPException(status_code=404, detail="Bistro introuvable")

    existing = await db.execute(
        select(Favorite).where(Favorite.user_id == current_user.id, Favorite.bistro_id == bistro_id)
    )
    if existing.scalar_one_or_none():
        return {"message": "Déjà en favoris"}

    fav = Favorite(user_id=current_user.id, bistro_id=bistro_id)
    db.add(fav)
    await db.commit()
    return {"message": "Ajouté aux favoris"}


@router.delete("/{bistro_id}", status_code=status.HTTP_200_OK)
async def remove_favorite(
    bistro_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Favorite).where(Favorite.user_id == current_user.id, Favorite.bistro_id == bistro_id)
    )
    fav = result.scalar_one_or_none()
    if not fav:
        raise HTTPException(status_code=404, detail="Favori introuvable")

    await db.delete(fav)
    await db.commit()
    return {"message": "Retiré des favoris"}
