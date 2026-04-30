from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from sqlalchemy import text

from database import engine, Base, settings
from middleware.redirections import handle_redirections
from routers import bistros, search, nearby, users, favorites


@asynccontextmanager
async def lifespan(app: FastAPI):
    async with engine.begin() as conn:
        await conn.execute(text("CREATE EXTENSION IF NOT EXISTS postgis"))
        await conn.execute(text("CREATE EXTENSION IF NOT EXISTS pg_trgm"))
        await conn.execute(text("CREATE EXTENSION IF NOT EXISTS unaccent"))
        await conn.run_sync(Base.metadata.create_all)

        await conn.execute(text("""
            CREATE OR REPLACE FUNCTION sync_geom()
            RETURNS TRIGGER AS $$
            BEGIN
              IF NEW.latitude IS NOT NULL AND NEW.longitude IS NOT NULL THEN
                NEW.geom = ST_SetSRID(ST_MakePoint(NEW.longitude, NEW.latitude), 4326);
              END IF;
              RETURN NEW;
            END;
            $$ LANGUAGE plpgsql
        """))

        await conn.execute(text("""
            DO $$ BEGIN
              CREATE TRIGGER trg_sync_geom
              BEFORE INSERT OR UPDATE ON bistros
              FOR EACH ROW EXECUTE FUNCTION sync_geom();
            EXCEPTION WHEN duplicate_object THEN NULL;
            END $$
        """))

        await conn.execute(text("""
            ALTER TABLE bistros
            ADD COLUMN IF NOT EXISTS geom geometry(Point, 4326)
        """))

        await conn.execute(text("""
            CREATE INDEX IF NOT EXISTS idx_bistros_geom ON bistros USING GIST(geom)
        """))

        await conn.execute(text("""
            ALTER TABLE bistros
            ADD COLUMN IF NOT EXISTS search_vector tsvector
        """))

        await conn.execute(text("""
            CREATE INDEX IF NOT EXISTS idx_bistros_fts ON bistros USING GIN(search_vector)
        """))

        await conn.execute(text("""
            CREATE INDEX IF NOT EXISTS idx_bistros_trgm ON bistros USING GIN(name gin_trgm_ops)
        """))

        await conn.execute(text("""
            CREATE OR REPLACE FUNCTION update_search_vector()
            RETURNS TRIGGER AS $$
            BEGIN
              NEW.search_vector =
                setweight(to_tsvector('french', unaccent(coalesce(NEW.name, ''))), 'A') ||
                setweight(to_tsvector('french', unaccent(coalesce(NEW.quartier, ''))), 'B') ||
                setweight(to_tsvector('french', unaccent(coalesce(NEW.description, ''))), 'C') ||
                setweight(to_tsvector('french', unaccent(coalesce(NEW.review_text, ''))), 'D');
              RETURN NEW;
            END;
            $$ LANGUAGE plpgsql
        """))

        await conn.execute(text("""
            DO $$ BEGIN
              CREATE TRIGGER trg_search_vector
              BEFORE INSERT OR UPDATE ON bistros
              FOR EACH ROW EXECUTE FUNCTION update_search_vector();
            EXCEPTION WHEN duplicate_object THEN NULL;
            END $$
        """))

    yield


app = FastAPI(title="Pudlowski API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins.split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.middleware("http")(handle_redirections)

app.include_router(bistros.router)
app.include_router(search.router)
app.include_router(nearby.router)
app.include_router(users.router)
app.include_router(favorites.router)


@app.get("/health")
async def health():
    return {"status": "ok"}
