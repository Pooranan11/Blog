"""
Script de seed idempotent — 100 bistros parisiens fictifs mais réalistes.
Usage : python seed.py
"""
import asyncio
import random
import unicodedata
import re
import os
import asyncpg

DATABASE_URL = os.environ.get(
    "DATABASE_URL",
    "postgresql+asyncpg://pudlowski:changeme@localhost:5432/pudlowski",
)
# asyncpg attend un DSN sans le préfixe SQLAlchemy
PG_DSN = DATABASE_URL.replace("postgresql+asyncpg://", "postgresql://")


def slugify(text: str) -> str:
    nfkd = unicodedata.normalize("NFKD", text)
    ascii_str = nfkd.encode("ascii", "ignore").decode("ascii")
    lower = ascii_str.lower()
    return re.sub(r"[^a-z0-9]+", "-", lower).strip("-")


CUISINE_TYPES = [
    "Bistrot traditionnel",
    "Brasserie",
    "Bar à vins",
    "Gastronomique",
    "Cuisine du marché",
    "Fruits de mer",
    "Bistronomique",
    "Café parisien",
]

PREFIXES = [
    "Le Comptoir de", "Chez", "Café de", "La Brasserie", "Au",
    "L'Atelier de", "Le Bistrot", "La Table de", "Le Bar de", "L'Ardoise",
    "Le Zinc de", "Au Petit", "La Cave de", "Le Coin de", "Au Vieux",
]

SUFFIXES = [
    "Paris", "la Butte", "la Place", "Montmartre", "Belleville",
    "la Bastille", "République", "l'Odéon", "Saint-Germain", "la Madeleine",
    "Pigalle", "Oberkampf", "Ménilmontant", "Marais", "la Nation",
    "Denfert", "Montparnasse", "Bastille", "la Contrescarpe", "l'Île",
    "Clignancourt", "Lamarck", "Abbesses", "Jules", "Victor",
    "la Fontaine", "Léon", "Marcel", "Fernand", "Gaston", "Émile",
    "la Maison", "la Cuisine", "la Bonne Étoile", "du Midi", "du Soir",
]

DESCRIPTIONS = [
    "Une adresse confidentielle tenue par deux anciens du Crillon. La carte, courte et précise, change au gré des saisons.",
    "Guinguette reconvertie en bistrot de quartier, où la générosité du plat prime sur la sophistication de la présentation.",
    "Ancienne épicerie fine transformée en salle à manger partagée. Le chef imposait jadis sa carte unique ; il a depuis cédé du terrain.",
    "Cave à vins reconvertie en restaurant le midi, encore cave à vins le soir. La cuisine suit la logique du vin, pas l'inverse.",
    "Comptoir en zinc, banquettes en moleskine, ardoise au mur. Tout ici dit que l'on ne cherche pas à impressionner.",
    "Petit format, grande ambition. Dix tables serrées, une cuisine ouverte, un chef qui ne prend pas de réservation.",
    "Bistrot de poche ouvert par un sommelier reconverti cuisinier. La liste des vins est plus longue que la carte.",
    "Brasserie à l'ancienne où le service en tablier blanc est encore la règle. Le foie de veau est une institution.",
    "Ancienne crémerie dont le carrelage blanc d'origine a été conservé. La cuisine est précise sans être spectaculaire.",
    "Table de quartier fréquentée par les libraires du coin. L'oeuf mayonnaise et le boudin noir valent le détour.",
    "Bistrot de pêcheur sans vue sur la mer. Les huîtres arrivent de Bretagne le matin ; elles sont finies avant le soir.",
    "Restaurant de poche où le chef joue la carte de la simplicité radicale. Trois entrées, trois plats, trois desserts.",
    "Ancienne boucherie reconvertie : le plafond à caissons et les crochets ont été conservés à dessein.",
    "Adresse discrète sur une rue pavée, à deux pas du canal. La cuisine française y est pratiquée sans complexes ni fioriture.",
    "Table familiale reprise par la troisième génération. Les recettes de la grand-mère côtoient les trouvailles du marché.",
]

REVIEWS = [
    "La cuisine est nette, sans esbroufe, portée par des produits achetés le matin même. Le service manque encore d'assurance mais on sent une vraie volonté de bien faire. Prix honnêtes pour l'arrondissement.",
    "Bon bistrot de quartier sans prétention excessive. L'entrecôte est saignante quand on la demande saignante, ce qui n'est pas si courant. Cave courte mais bien choisie. Revenir.",
    "Quelques maladresses en salle, mais la cuisine est au diapason : directe, généreuse, sans esbroufe. La terrine maison est une des meilleures du secteur. Prix raisonnables.",
    "On sent que le chef a de la technique mais cherche encore son style. Les cuissons sont irréprochables. La salle manque de chaleur. Prometteuse adresse à surveiller.",
    "Pas de fausse modestie ici : les produits sont beaux, la cuisine les respecte. Le foie gras poêlé est un modèle du genre. Peut se montrer irrégulier en soirée.",
    "Table solide sans être exceptionnelle. Le chef connaît ses classiques et ne cherche pas à les réinventer. L'accueil est sincère, ce qui compte autant que le reste.",
    "Cuisine de bistrot dans ce qu'elle a de meilleur : la blanquette, le Paris-Brest, le Saint-Nectaire. Rien d'inutile, rien de manquant. Service rodé.",
    "La carte des vins est la vraie attraction. La cuisine se contente de suivre intelligemment. Bon accord mets-vins au verre, tarifs abordables.",
    "Excellent bistrot d'angle, animé le midi par les habitués du quartier. Le pot-au-feu du vendredi est déjà presque légendaire dans le coin.",
    "Petite salle bruyante, service rapide, cuisine directe. Pas l'endroit pour un dîner romantique. L'endroit idéal pour un déjeuner efficace et satisfaisant.",
    "La carte change toutes les semaines selon les arrivages. On y mange mieux en milieu de semaine quand les produits sont frais. Sommelier de talent.",
    "Bonne adresse sans fioriture. La pièce de boeuf est correctement maturée, les légumes viennent du Val-de-Loire. Service attentif sans être servile.",
    "Cuisine régulière et sans surprise, ce qui est une qualité en soi. La tarte fine aux pommes reste la meilleure raison de revenir.",
    "Lieu en rodage — on sent que le potentiel est là mais que la machine ne tourne pas encore à plein régime. À revoir dans six mois.",
    "L'une des meilleures terrines de campagne de Paris, servie avec des cornichons maison. Le reste de la carte est à l'avenant. Prix sage.",
]

# Répartition pondérée sur les arrondissements comme en réalité parisienne
ARRONDISSEMENT_WEIGHTS = {
    1: 8, 2: 4, 3: 7, 4: 5, 5: 8, 6: 9, 7: 3,
    8: 3, 9: 7, 10: 5, 11: 10, 12: 3, 13: 3, 14: 4,
    15: 3, 16: 2, 17: 4, 18: 9, 19: 4, 20: 6,
}

QUARTIERS = {
    1: ["Châtelet", "Les Halles", "Louvre", "Palais-Royal"],
    2: ["Bonne-Nouvelle", "Sentier", "Vivienne"],
    3: ["Temple", "Arts-et-Métiers", "Haut-Marais"],
    4: ["Marais", "Île Saint-Louis", "Saint-Paul"],
    5: ["Quartier Latin", "Contrescarpe", "Jussieu", "Mouffetard"],
    6: ["Saint-Germain-des-Prés", "Odéon", "Luxembourg", "Montparnasse"],
    7: ["Invalides", "École Militaire", "Grenelle"],
    8: ["Champs-Élysées", "Madeleine", "Parc Monceau"],
    9: ["Pigalle", "SoPi", "Opéra", "Rochechouart"],
    10: ["Canal Saint-Martin", "République", "Gare du Nord"],
    11: ["Oberkampf", "Bastille", "Charonne", "Nation", "Roquette"],
    12: ["Bercy", "Faubourg Saint-Antoine", "Reuilly"],
    13: ["Butte-aux-Cailles", "Gobelins", "Tolbiac"],
    14: ["Montparnasse", "Denfert-Rochereau", "Pernéty"],
    15: ["Beaugrenelle", "Commerce", "Javel"],
    16: ["Passy", "Auteuil", "Muette"],
    17: ["Batignolles", "Épinettes", "Ternes"],
    18: ["Montmartre", "Abbesses", "Clignancourt", "La Chapelle", "Goutte d'Or"],
    19: ["Buttes-Chaumont", "Villette", "Belleville"],
    20: ["Ménilmontant", "Belleville", "Charonne", "Gambetta"],
}

GPS_BOUNDS = {
    1:  ((48.855, 48.866), (2.338, 2.358)),
    2:  ((48.864, 48.870), (2.340, 2.356)),
    3:  ((48.859, 48.867), (2.352, 2.367)),
    4:  ((48.848, 48.860), (2.348, 2.362)),
    5:  ((48.844, 48.856), (2.345, 2.360)),
    6:  ((48.847, 48.858), (2.326, 2.346)),
    7:  ((48.848, 48.862), (2.299, 2.328)),
    8:  ((48.868, 48.882), (2.295, 2.322)),
    9:  ((48.873, 48.884), (2.329, 2.348)),
    10: ((48.868, 48.882), (2.348, 2.370)),
    11: ((48.854, 48.872), (2.362, 2.396)),
    12: ((48.836, 48.855), (2.370, 2.410)),
    13: ((48.818, 48.840), (2.345, 2.380)),
    14: ((48.828, 48.848), (2.313, 2.345)),
    15: ((48.832, 48.857), (2.278, 2.316)),
    16: ((48.855, 48.890), (2.241, 2.283)),
    17: ((48.879, 48.897), (2.296, 2.332)),
    18: ((48.879, 48.905), (2.330, 2.367)),
    19: ((48.875, 48.898), (2.370, 2.405)),
    20: ((48.858, 48.880), (2.386, 2.415)),
}

STREET_TYPES = ["rue", "boulevard", "avenue", "impasse", "passage", "villa", "allée"]
STREET_NAMES = [
    "du Faubourg", "de la Roquette", "Oberkampf", "Saint-Antoine", "du Temple",
    "des Martyrs", "Lepic", "Lamarck", "Ordener", "Championnet", "de Bretagne",
    "du Bac", "Mouffetard", "Monge", "de la Huchette", "Dauphine",
    "de Rivoli", "Saint-Denis", "du Château", "de la Gaîté",
    "de la Fontaine-au-Roi", "Jean-Pierre Timbaud", "de la Folie-Méricourt",
    "Vieille-du-Temple", "des Rosiers", "Charlot", "du Pas-de-la-Mule",
    "Saint-Maur", "de Charonne", "de la Croix-Nivert",
]


def random_rating() -> float:
    """Distribution réaliste : peu de 0-2, beaucoup de 3-4.5."""
    r = random.choices(
        [1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0, 4.5, 5.0],
        weights=[1, 2, 3, 5, 12, 20, 25, 18, 6],
    )[0]
    return round(r + random.uniform(-0.1, 0.1), 1)


def build_bistros(n: int = 100) -> list[dict]:
    arrondissements = list(ARRONDISSEMENT_WEIGHTS.keys())
    weights = list(ARRONDISSEMENT_WEIGHTS.values())

    used_slugs: set[str] = set()
    bistros = []

    for i in range(n):
        arr = random.choices(arrondissements, weights=weights)[0]
        prefix = random.choice(PREFIXES)
        suffix = random.choice(SUFFIXES)
        name = f"{prefix} {suffix}"

        slug_base = slugify(name)
        slug = slug_base
        counter = 1
        while slug in used_slugs:
            slug = f"{slug_base}-{counter}"
            counter += 1
        used_slugs.add(slug)

        lat_range, lng_range = GPS_BOUNDS[arr]
        lat = round(random.uniform(*lat_range), 6)
        lng = round(random.uniform(*lng_range), 6)

        street_num = random.randint(1, 120)
        street = f"{street_num} {random.choice(STREET_TYPES)} {random.choice(STREET_NAMES)}"
        postal = f"750{arr:02d}"
        address = f"{street}, {postal} Paris {arr}e"

        rating = random_rating()

        bistros.append({
            "name": name,
            "slug": slug,
            "description": random.choice(DESCRIPTIONS),
            "address": address,
            "arrondissement": arr,
            "quartier": random.choice(QUARTIERS[arr]),
            "latitude": lat,
            "longitude": lng,
            "cuisine_type": random.choice(CUISINE_TYPES),
            "price_range": random.choices([1, 2, 3, 4], weights=[10, 35, 40, 15])[0],
            "rating": max(0.0, min(5.0, rating)),
            "review_text": random.choice(REVIEWS),
            "is_featured": False,
        })

    # Les 10 mieux notés deviennent featured
    bistros.sort(key=lambda x: x["rating"], reverse=True)
    for b in bistros[:10]:
        b["is_featured"] = True

    return bistros


async def init_schema(conn):
    await conn.execute("CREATE EXTENSION IF NOT EXISTS postgis")
    await conn.execute("CREATE EXTENSION IF NOT EXISTS pg_trgm")
    await conn.execute("CREATE EXTENSION IF NOT EXISTS unaccent")

    await conn.execute("""
        CREATE TABLE IF NOT EXISTS bistros (
            id              SERIAL PRIMARY KEY,
            name            VARCHAR(255) NOT NULL,
            slug            VARCHAR(255) UNIQUE NOT NULL,
            description     TEXT,
            address         VARCHAR(255),
            arrondissement  INTEGER CHECK (arrondissement BETWEEN 1 AND 20),
            quartier        VARCHAR(100),
            latitude        FLOAT,
            longitude       FLOAT,
            geom            GEOMETRY(Point, 4326),
            cuisine_type    VARCHAR(100),
            price_range     INTEGER CHECK (price_range BETWEEN 1 AND 4),
            rating          FLOAT CHECK (rating BETWEEN 0.0 AND 5.0),
            review_text     TEXT,
            is_featured     BOOLEAN DEFAULT false,
            created_at      TIMESTAMP DEFAULT NOW(),
            updated_at      TIMESTAMP DEFAULT NOW(),
            search_vector   TSVECTOR
        )
    """)

    await conn.execute("""
        CREATE OR REPLACE FUNCTION sync_geom()
        RETURNS TRIGGER AS $$
        BEGIN
          IF NEW.latitude IS NOT NULL AND NEW.longitude IS NOT NULL THEN
            NEW.geom = ST_SetSRID(ST_MakePoint(NEW.longitude, NEW.latitude), 4326);
          END IF;
          RETURN NEW;
        END;
        $$ LANGUAGE plpgsql
    """)

    await conn.execute("""
        DO $$ BEGIN
          CREATE TRIGGER trg_sync_geom
          BEFORE INSERT OR UPDATE ON bistros
          FOR EACH ROW EXECUTE FUNCTION sync_geom();
        EXCEPTION WHEN duplicate_object THEN NULL;
        END $$
    """)

    await conn.execute("""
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
    """)

    await conn.execute("""
        DO $$ BEGIN
          CREATE TRIGGER trg_search_vector
          BEFORE INSERT OR UPDATE ON bistros
          FOR EACH ROW EXECUTE FUNCTION update_search_vector();
        EXCEPTION WHEN duplicate_object THEN NULL;
        END $$
    """)

    await conn.execute("CREATE INDEX IF NOT EXISTS idx_bistros_geom ON bistros USING GIST(geom)")
    await conn.execute("CREATE INDEX IF NOT EXISTS idx_bistros_fts ON bistros USING GIN(search_vector)")
    await conn.execute("CREATE INDEX IF NOT EXISTS idx_bistros_trgm ON bistros USING GIN(name gin_trgm_ops)")
    await conn.execute("CREATE INDEX IF NOT EXISTS idx_bistros_arrondissement ON bistros(arrondissement)")
    await conn.execute("CREATE INDEX IF NOT EXISTS idx_bistros_rating ON bistros(rating DESC)")
    await conn.execute("CREATE INDEX IF NOT EXISTS idx_bistros_cuisine ON bistros(cuisine_type)")

    print("Schéma initialisé.")


async def run_seed():
    conn = await asyncpg.connect(PG_DSN)

    await init_schema(conn)

    bistros = build_bistros(100)

    inserted = 0
    for b in bistros:
        result = await conn.execute(
            """
            INSERT INTO bistros (
                name, slug, description, address, arrondissement, quartier,
                latitude, longitude, cuisine_type, price_range, rating,
                review_text, is_featured
            ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
            ON CONFLICT (slug) DO NOTHING
            """,
            b["name"], b["slug"], b["description"], b["address"],
            b["arrondissement"], b["quartier"], b["latitude"], b["longitude"],
            b["cuisine_type"], b["price_range"], b["rating"],
            b["review_text"], b["is_featured"],
        )
        if result == "INSERT 0 1":
            inserted += 1

    await conn.close()
    print(f"Seed terminé : {inserted} bistros insérés (doublons ignorés).")


if __name__ == "__main__":
    asyncio.run(run_seed())
