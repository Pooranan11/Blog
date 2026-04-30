import { ARTICLES } from '@/lib/mockArticles'
import { notFound } from 'next/navigation'
import Link from 'next/link'

export function generateMetadata({ params }) {
  const article = ARTICLES.find(a => a.slug === params.slug)
  if (!article) return { title: 'Pudlowski' }
  return { title: `${article.title} — Pudlowski` }
}

export default function ArticlePage({ params }) {
  const article = ARTICLES.find(a => a.slug === params.slug)
  if (!article) notFound()

  const related = ARTICLES.filter(a => a.id !== article.id && a.category === article.category).slice(0, 3)

  return (
    <div style={{ background: '#fafaf8', minHeight: '80vh' }}>
      {/* Header article */}
      <div style={{
        height: '320px',
        background: `linear-gradient(135deg, ${article.color}dd, ${article.color}66)`,
        display: 'flex',
        alignItems: 'flex-end',
        padding: '2rem',
      }}>
        <div style={{ maxWidth: '800px' }}>
          <span style={{ background: '#c0392b', color: '#fff', fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.1em', padding: '0.2rem 0.5rem', marginBottom: '1rem', display: 'inline-block' }}>
            {article.category}
          </span>
          <h1 style={{ fontFamily: 'Georgia, serif', fontSize: 'clamp(1.5rem, 4vw, 2.5rem)', fontWeight: 400, color: '#fff', lineHeight: 1.2 }}>
            {article.title}
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', marginTop: '0.75rem' }}>{article.date} · Gilles Pudlowski</p>
        </div>
      </div>

      <div style={{ maxWidth: '800px', margin: '0 auto', padding: '3rem 2rem' }}>
        <p style={{ fontFamily: 'Georgia, serif', fontSize: '1.15rem', lineHeight: 1.8, color: '#2c2824', marginBottom: '2rem', fontStyle: 'italic' }}>
          {article.excerpt}
        </p>
        <div style={{ width: '40px', height: '2px', background: '#c0392b', marginBottom: '2rem' }} />
        <p style={{ fontSize: '0.95rem', lineHeight: 1.8, color: '#2c2824' }}>
          {article.excerpt}
        </p>
        <p style={{ fontSize: '0.95rem', lineHeight: 1.8, color: '#2c2824', marginTop: '1.5rem' }}>
          Ce texte est un extrait du blog de Gilles Pudlowski. Le contenu complet sera disponible lors de la migration des données WordPress.
        </p>

        <div style={{ marginTop: '3rem', paddingTop: '2rem', borderTop: '1px solid #e8e4df' }}>
          <Link href="/articles" style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#c0392b' }}>
            ← Tous les articles
          </Link>
        </div>
      </div>

      {related.length > 0 && (
        <section style={{ background: '#f5f2ed', padding: '3rem 2rem' }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <p style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.15em', color: '#a09890', marginBottom: '1.5rem' }}>Dans la même catégorie</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem' }}>
              {related.map(a => (
                <article key={a.id} style={{ background: '#fff', border: '1px solid #e8e4df' }}>
                  <div style={{ height: '100px', background: `linear-gradient(135deg, ${a.color}cc, ${a.color}44)` }} />
                  <div style={{ padding: '1rem' }}>
                    <p style={{ fontFamily: 'Georgia, serif', fontSize: '0.9rem', lineHeight: 1.3 }}>
                      <Link href={`/articles/${a.slug}`} style={{ color: '#0a0a0a' }}>{a.title}</Link>
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
