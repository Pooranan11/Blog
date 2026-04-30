# Pudlowski — Guide Gastronomique Paris

Refonte complète de [gillespudlowski.com](https://gillespudlowski.com).

**Stack :** Next.js 14 · FastAPI · PostgreSQL 15 + PostGIS · NextAuth.js · Leaflet · Docker

---

## Démarrage rapide

```bash
# 1. Copier les variables d'environnement
cp .env.example .env
# Éditer .env avec vos valeurs

# 2. Lancer les services
docker-compose up -d

# 3. Attendre que la DB soit prête, puis lancer le seed (100 bistros)
docker-compose exec backend python seed.py

# 4. Accès
# Frontend  →  http://localhost:3000
# API       →  http://localhost:8000
# API docs  →  http://localhost:8000/docs
```

---

## Structure

```
pudlowski/
├── backend/          FastAPI + PostgreSQL
├── frontend/         Next.js 14 App Router
├── docker-compose.yml
└── .env.example
```

## API

| Endpoint | Description |
|---|---|
| `GET /api/bistros` | Liste paginée avec filtres |
| `GET /api/bistros/featured` | 10 coups de cœur |
| `GET /api/bistros/{slug}` | Fiche détaillée |
| `GET /api/search?q=` | Recherche full-text + trigramme fallback |
| `GET /api/nearby?lat=&lng=` | Bistrots proches (PostGIS) |
| `POST /api/auth/register` | Inscription |
| `POST /api/auth/login` | Connexion |
| `GET /api/favorites` | Favoris (JWT requis) |

Documentation interactive : `http://localhost:8000/docs`
