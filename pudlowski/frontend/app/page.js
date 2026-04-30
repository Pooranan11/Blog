import { getFeaturedBistros } from '@/lib/api'
import { ARTICLES, CATEGORIES, COMMENTAIRES, LIVRES } from '@/lib/mockArticles'
import { MOCK_BISTROS } from '@/lib/mockBistros'
import BistroCard from '@/components/BistroCard'
import SearchBar from '@/components/SearchBar'
import NearbySection from './NearbySection'
import NewsletterForm from './NewsletterForm'
import CategoryTabs from './CategoryTabs'
import CarnetSection from './CarnetSection'
import Image from 'next/image'
import Link from 'next/link'

export const metadata = {
  title: 'Le blog de Gilles Pudlowski — Les pieds dans le plat',
  description: 'Chroniques, critiques littéraires et chroniques gastronomiques par Gilles Pudlowski.',
}

function ArticleCard({ article, large = false }) {
  return (
    <article style={{
      background: '#fff',
      border: '1px solid #e8e4df',
      display: 'flex',
      flexDirection: 'column',
    }}>
      <div style={{
        height: large ? '220px' : '160px',
        background: `linear-gradient(135deg, ${article.color}cc, ${article.color}55)`,
        display: 'flex',
        alignItems: 'flex-end',
        padding: '1rem',
        position: 'relative',
      }}>
        <span style={{
          background: '#c0392b',
          color: '#fff',
          fontSize: '0.65rem',
          textTransform: 'uppercase',
          letterSpacing: '0.1em',
          padding: '0.2rem 0.5rem',
        }}>{article.category}</span>
      </div>
      <div style={{ padding: '1.25rem', flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        <p style={{ fontSize: '0.7rem', color: '#a09890', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          {article.date}
        </p>
        <h3 style={{
          fontFamily: 'Georgia, serif',
          fontSize: large ? '1.15rem' : '1rem',
          fontWeight: 400,
          lineHeight: 1.35,
          color: '#0a0a0a',
        }}>
          <Link href={`/articles/${article.slug}`} style={{ color: 'inherit' }}>
            {article.title}
          </Link>
        </h3>
        <p style={{
          fontSize: '0.82rem',
          color: '#6b6460',
          lineHeight: 1.6,
          display: '-webkit-box',
          WebkitLineClamp: large ? 4 : 3,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
          flex: 1,
        }}>
          {article.excerpt}
        </p>
        <Link href={`/articles/${article.slug}`} style={{
          fontSize: '0.72rem',
          textTransform: 'uppercase',
          letterSpacing: '0.1em',
          color: '#c0392b',
          marginTop: '0.5rem',
        }}>
          Lire la suite →
        </Link>
      </div>
    </article>
  )
}

function ArticleRow({ article }) {
  return (
    <article style={{
      display: 'grid',
      gridTemplateColumns: '120px 1fr',
      gap: '1.25rem',
      padding: '1.5rem 0',
      borderBottom: '1px solid #e8e4df',
    }}>
      <div style={{
        background: `linear-gradient(135deg, ${article.color}cc, ${article.color}44)`,
        borderRadius: '0',
        flexShrink: 0,
      }} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <span style={{
            background: '#c0392b',
            color: '#fff',
            fontSize: '0.6rem',
            textTransform: 'uppercase',
            letterSpacing: '0.1em',
            padding: '0.15rem 0.4rem',
          }}>{article.category}</span>
          <span style={{ fontSize: '0.7rem', color: '#a09890' }}>{article.date}</span>
        </div>
        <h3 style={{
          fontFamily: 'Georgia, serif',
          fontSize: '1.05rem',
          fontWeight: 400,
          lineHeight: 1.3,
          margin: 0,
        }}>
          <Link href={`/articles/${article.slug}`} style={{ color: '#0a0a0a' }}>
            {article.title}
          </Link>
        </h3>
        <p style={{
          fontSize: '0.83rem',
          color: '#6b6460',
          lineHeight: 1.6,
          margin: 0,
          display: '-webkit-box',
          WebkitLineClamp: 3,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
        }}>
          {article.excerpt}
        </p>
        <Link href={`/articles/${article.slug}`} style={{
          fontSize: '0.72rem',
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
          color: '#c0392b',
          marginTop: '0.25rem',
        }}>
          Lire →
        </Link>
      </div>
    </article>
  )
}

export default async function HomePage() {
  let featuredBistros = []
  try {
    featuredBistros = await getFeaturedBistros()
  } catch {
    // API indisponible — données mock utilisées en fallback
  }
  const carnetBistros = featuredBistros.length > 0 ? featuredBistros : MOCK_BISTROS

  const featuredArticles = ARTICLES.filter(a => a.featured)
  const latestArticles = ARTICLES.filter(a => !a.featured)

  return (
    <>
      {/* ── HERO ── */}
      <section style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        minHeight: 'calc(85vh - 56px)',
        background: '#0a0a0a',
      }}>
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '5rem 4rem',
          color: '#fafaf8',
        }}>
          <p style={{
            fontSize: '0.7rem',
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
            color: '#c0392b',
            marginBottom: '1.5rem',
          }}>
            Guide gastronomique indépendant
          </p>
          <h1 style={{
            fontFamily: 'Georgia, serif',
            fontSize: 'clamp(2.2rem, 3.5vw, 4rem)',
            fontWeight: 400,
            lineHeight: 1.1,
            marginBottom: '2rem',
            color: '#fafaf8',
          }}>
            Le goût<br/>de Paris,<br/>sans compromis.
          </h1>
          <p style={{
            color: '#6b6460',
            fontSize: '0.9rem',
            lineHeight: 1.7,
            maxWidth: '360px',
            marginBottom: '2.5rem',
          }}>
            Depuis quarante ans, Gilles Pudlowski parcourt les salles, goûte, juge et note. Sans publicité, sans concession.
          </p>
          <SearchBar />
        </div>
        <div style={{ position: 'relative', overflow: 'hidden' }}>
          <Image
            src="/pudlowski.jpg"
            alt="Gilles Pudlowski"
            fill
            style={{
              objectFit: 'cover',
              objectPosition: '50% 15%',
              filter: 'grayscale(100%) contrast(1.1) brightness(0.85)',
              transform: 'scale(1.35)',
              transformOrigin: '50% 20%',
            }}
            priority
          />
          <div style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(to right, #0a0a0a 0%, transparent 30%)',
            pointerEvents: 'none',
          }} />
          <p style={{
            position: 'absolute',
            bottom: '2rem',
            right: '2rem',
            color: 'rgba(255,255,255,0.35)',
            fontSize: '0.65rem',
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            fontFamily: 'Georgia, serif',
          }}>
            Gilles Pudlowski
          </p>
        </div>
      </section>

      {/* ── CATÉGORIES ── */}
      <div style={{ background: '#0a0a0a', borderTop: '1px solid #1e1e1e', padding: '0 2rem' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <CategoryTabs categories={CATEGORIES} />
        </div>
      </div>

      {/* ── EN CE MOMENT ── */}
      <section style={{ background: '#fafaf8', padding: '4rem 2rem' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '1rem', marginBottom: '2rem' }}>
            <p style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.15em', color: '#a09890' }}>En ce moment sur le blog</p>
            <div style={{ flex: 1, height: '1px', background: '#e8e4df' }} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem' }}>
            {featuredArticles.map(a => <ArticleCard key={a.id} article={a} large />)}
          </div>
        </div>
      </section>

      {/* ── DERNIERS ARTICLES + SIDEBAR ── */}
      <section style={{ background: '#f5f2ed', padding: '4rem 2rem' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 320px', gap: '3rem' }}>

          {/* Articles liste */}
          <div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '1rem', marginBottom: '0.5rem' }}>
              <h2 style={{ fontFamily: 'Georgia, serif', fontSize: '1.5rem', fontWeight: 400 }}>
                Restaurants, boutiques, hôtels, retrouvez nos articles les plus récents
              </h2>
            </div>
            <div style={{ width: '40px', height: '2px', background: '#c0392b', marginBottom: '1.5rem' }} />

            {latestArticles.map(a => <ArticleRow key={a.id} article={a} />)}

            <Link href="/articles" style={{
              display: 'inline-block',
              marginTop: '2rem',
              border: '1px solid #0a0a0a',
              padding: '0.65rem 1.5rem',
              fontSize: '0.8rem',
              textTransform: 'uppercase',
              letterSpacing: '0.1em',
              color: '#0a0a0a',
            }}>
              Tous les articles →
            </Link>
          </div>

          {/* Sidebar */}
          <aside style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

            {/* Newsletter */}
            <div style={{ background: '#0a0a0a', color: '#fafaf8', padding: '2rem' }}>
              <h3 style={{ fontFamily: 'Georgia, serif', fontSize: '1.1rem', fontWeight: 400, marginBottom: '0.75rem' }}>
                Newsletter
              </h3>
              <p style={{ fontSize: '0.8rem', color: '#a09890', lineHeight: 1.6, marginBottom: '1.25rem' }}>
                Chaque semaine les actualités et le meilleur des bonnes adresses de Paris directement dans votre boîte mail.
              </p>
              <NewsletterForm />
            </div>

            {/* Derniers commentaires */}
            <div style={{ background: '#fff', padding: '1.5rem', border: '1px solid #e8e4df' }}>
              <h3 style={{
                fontFamily: 'Georgia, serif',
                fontSize: '1rem',
                fontWeight: 400,
                marginBottom: '1.25rem',
                paddingBottom: '0.75rem',
                borderBottom: '1px solid #e8e4df',
              }}>
                Derniers commentaires
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {COMMENTAIRES.map((c, i) => (
                  <div key={i} style={{ fontSize: '0.8rem', lineHeight: 1.5 }}>
                    <p style={{ color: '#0a0a0a', marginBottom: '0.2rem' }}>
                      <strong>{c.auteur}</strong> sur <em>{c.article}</em>
                    </p>
                    <p style={{ color: '#6b6460' }}>« {c.texte} »</p>
                    <p style={{ color: '#a09890', fontSize: '0.7rem', marginTop: '0.2rem' }}>{c.date}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Derniers ouvrages */}
            <div style={{ background: '#fff', padding: '1.5rem', border: '1px solid #e8e4df' }}>
              <h3 style={{
                fontFamily: 'Georgia, serif',
                fontSize: '1rem',
                fontWeight: 400,
                marginBottom: '1.25rem',
                paddingBottom: '0.75rem',
                borderBottom: '1px solid #e8e4df',
              }}>
                Découvrez nos derniers ouvrages
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {LIVRES.map((l, i) => (
                  <div key={i} style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                    <div style={{
                      width: '48px',
                      height: '64px',
                      background: l.couleur,
                      flexShrink: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                      <span style={{ color: '#fff', fontSize: '0.55rem', textAlign: 'center', padding: '0.25rem', lineHeight: 1.3, fontFamily: 'Georgia, serif' }}>
                        PUDLO
                      </span>
                    </div>
                    <div>
                      <p style={{ fontFamily: 'Georgia, serif', fontSize: '0.85rem', fontWeight: 400, color: '#0a0a0a' }}>{l.titre}</p>
                      <p style={{ fontSize: '0.72rem', color: '#6b6460', marginTop: '0.2rem' }}>{l.sousTitre}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </aside>
        </div>
      </section>

      {/* ── CARNET DE VOYAGE ── */}
      <CarnetSection bistros={carnetBistros} />

      {/* ── COUPS DE CŒUR BISTROTS ── */}
      {featuredBistros.length > 0 && (
        <section style={{ background: '#fafaf8', padding: '4rem 2rem' }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '1rem', marginBottom: '0.5rem' }}>
              <p style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.15em', color: '#a09890' }}>Guide</p>
              <div style={{ flex: 1, height: '1px', background: '#e8e4df' }} />
              <Link href="/bistros" style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#c0392b' }}>
                Voir tout →
              </Link>
            </div>
            <h2 style={{ fontFamily: 'Georgia, serif', fontSize: '1.5rem', fontWeight: 400, marginBottom: '2rem' }}>
              Coups de cœur bistrots
            </h2>
            <div className="bistro-grid">
              {featuredBistros.slice(0, 4).map(b => <BistroCard key={b.id} {...b} />)}
            </div>
          </div>
        </section>
      )}

      {/* ── AUTOUR DE VOUS ── */}
      <NearbySection />
    </>
  )
}
