import { ARTICLES, CATEGORIES } from '@/lib/mockArticles'
import Link from 'next/link'

export const metadata = { title: 'Articles — Pudlowski' }

export default function ArticlesPage({ searchParams }) {
  const cat = searchParams?.categorie
  const filtered = cat ? ARTICLES.filter(a => a.category.toLowerCase() === cat.toLowerCase()) : ARTICLES

  return (
    <section style={{ padding: '4rem 2rem', background: '#fafaf8', minHeight: '80vh' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <p style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.15em', color: '#a09890', marginBottom: '0.5rem' }}>Blog</p>
        <h1 style={{ fontFamily: 'Georgia, serif', fontSize: '2rem', fontWeight: 400, marginBottom: '2rem' }}>
          {cat ? `Articles — ${cat}` : 'Tous les articles'}
        </h1>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '2.5rem' }}>
          <Link href="/articles" style={{
            padding: '0.35rem 0.85rem', border: '1px solid #e8e4df',
            fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em',
            background: !cat ? '#0a0a0a' : '#fff', color: !cat ? '#fff' : '#6b6460',
          }}>Tous</Link>
          {CATEGORIES.map(c => (
            <Link key={c.slug} href={`/articles?categorie=${c.label}`} style={{
              padding: '0.35rem 0.85rem', border: '1px solid #e8e4df',
              fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em',
              background: cat === c.label ? '#0a0a0a' : '#fff', color: cat === c.label ? '#fff' : '#6b6460',
            }}>{c.label}</Link>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
          {filtered.map(a => (
            <article key={a.id} style={{ background: '#fff', border: '1px solid #e8e4df' }}>
              <div style={{ height: '140px', background: `linear-gradient(135deg, ${a.color}cc, ${a.color}44)` }} />
              <div style={{ padding: '1.25rem' }}>
                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <span style={{ background: '#c0392b', color: '#fff', fontSize: '0.6rem', textTransform: 'uppercase', letterSpacing: '0.08em', padding: '0.15rem 0.4rem' }}>{a.category}</span>
                  <span style={{ fontSize: '0.7rem', color: '#a09890' }}>{a.date}</span>
                </div>
                <h2 style={{ fontFamily: 'Georgia, serif', fontSize: '1rem', fontWeight: 400, lineHeight: 1.3, marginBottom: '0.5rem' }}>
                  <Link href={`/articles/${a.slug}`} style={{ color: '#0a0a0a' }}>{a.title}</Link>
                </h2>
                <p style={{ fontSize: '0.82rem', color: '#6b6460', lineHeight: 1.6, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{a.excerpt}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
