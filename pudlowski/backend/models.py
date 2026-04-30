from sqlalchemy import Column, Integer, String, Float, Boolean, Text, DateTime, ForeignKey, UniqueConstraint
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from sqlalchemy.dialects.postgresql import TSVECTOR
from database import Base


class Bistro(Base):
    __tablename__ = "bistros"

    id = Column(Integer, primary_key=True)
    name = Column(String(255), nullable=False)
    slug = Column(String(255), unique=True, nullable=False)
    description = Column(Text)
    address = Column(String(255))
    arrondissement = Column(Integer)
    quartier = Column(String(100))
    latitude = Column(Float)
    longitude = Column(Float)
    search_vector = Column(TSVECTOR)
    cuisine_type = Column(String(100))
    price_range = Column(Integer)
    rating = Column(Float)
    review_text = Column(Text)
    is_featured = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    favorites = relationship("Favorite", back_populates="bistro", cascade="all, delete-orphan")


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True)
    email = Column(String(255), unique=True, nullable=False)
    username = Column(String(100))
    hashed_password = Column(String(255))
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    favorites = relationship("Favorite", back_populates="user", cascade="all, delete-orphan")


class Favorite(Base):
    __tablename__ = "favorites"
    __table_args__ = (UniqueConstraint("user_id", "bistro_id"),)

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    bistro_id = Column(Integer, ForeignKey("bistros.id", ondelete="CASCADE"), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="favorites")
    bistro = relationship("Bistro", back_populates="favorites")


class UrlRedirect(Base):
    __tablename__ = "url_redirects"

    id = Column(Integer, primary_key=True)
    old_url = Column(String(500), unique=True, nullable=False)
    new_url = Column(String(500), nullable=False)
