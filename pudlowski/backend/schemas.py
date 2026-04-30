from pydantic import BaseModel, EmailStr, field_validator
from datetime import datetime
from typing import Optional


class BistroBase(BaseModel):
    name: str
    slug: str
    description: Optional[str] = None
    address: Optional[str] = None
    arrondissement: Optional[int] = None
    quartier: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    cuisine_type: Optional[str] = None
    price_range: Optional[int] = None
    rating: Optional[float] = None
    review_text: Optional[str] = None
    is_featured: bool = False


class BistroOut(BistroBase):
    id: int
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class BistroDetail(BistroOut):
    similar: list["BistroOut"] = []


class BistroSlug(BaseModel):
    slug: str
    updated_at: datetime

    model_config = {"from_attributes": True}


class BistroWithDistance(BistroOut):
    distance_m: float


class PaginatedBistros(BaseModel):
    items: list[BistroOut]
    total: int
    page: int
    pages: int


class SearchResult(BaseModel):
    results: list[BistroOut]
    total: int
    query: str


class UserCreate(BaseModel):
    email: EmailStr
    username: Optional[str] = None
    password: str

    @field_validator("password")
    @classmethod
    def password_min_length(cls, v: str) -> str:
        if len(v) < 6:
            raise ValueError("Le mot de passe doit faire au moins 6 caractères")
        return v


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    id: int
    email: str
    username: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class TokenResponse(BaseModel):
    token: str
    user: UserOut


class FavoriteOut(BaseModel):
    id: int
    bistro_id: int
    created_at: datetime

    model_config = {"from_attributes": True}
