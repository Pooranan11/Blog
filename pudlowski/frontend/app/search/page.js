import { searchBistros } from '@/lib/api'
import { MOCK_BISTROS } from '@/lib/mockBistros'
import BistroCard from '@/components/BistroCard'
import SearchBar from '@/components/SearchBar'

export function generateMetadata({ searchParams }) {
  const q = searchParams?.q || ''
  return {
    title: q ? `"${q}" — Recherche Pudlowski` : 'Recherche — Pudlowski',
  }
}

function searchMock(q) {
  const term = q.toLowerCase()
  const results = MOCK_BISTROS.filter(b =>
    b.name.toLowerCase().includes(term) ||
    b.cuisine_type.toLowerCase().includes(term) ||
    b.quartier.toLowerCase().includes(term) ||
    b.description?.toLowerCase().includes(term)
  )
  return { results, total: results.length, query: q }
}

export default async function SearchPage({ searchParams }) {
  const q = searchParams?.q || ''
  let data = { results: [], total: 0, query: q }

  if (q) {
    try {
      data = await searchBistros(q)
    } catch {
      data = searchMock(q)
    }
  }

  return (
    <section className="section">
      <div className="container">
        <p className="section-sub">Résultats</p>
        <h1 className="section-title" style={{ marginBottom: '1.5rem' }}>
          {q ? `Recherche : "${q}"` : 'Rechercher un bistrot'}
        </h1>

        <div style={{ marginBottom: '2rem', color: '#0a0a0a' }}>
          <SearchBar initialValue={q} />
        </div>

        {q && (
          <p style={{ color: '#6b6460', fontSize: '0.85rem', marginBottom: '2rem' }}>
            {data.total} résultat{data.total > 1 ? 's' : ''} pour « {q} »
          </p>
        )}

        {data.results.length > 0 ? (
          <div className="bistro-grid">
            {data.results.map(b => <BistroCard key={b.id} {...b} />)}
          </div>
        ) : q ? (
          <p style={{ color: '#a09890', padding: '2rem 0' }}>
            Aucun bistrot trouvé pour « {q} ». Essayez un autre terme.
          </p>
        ) : null}
      </div>
    </section>
  )
}
