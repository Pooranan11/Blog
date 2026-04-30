import { getBistros } from '@/lib/api'
import BistroCard from '@/components/BistroCard'
import BistroPagination from './BistroPagination'
import BistroFilters from './BistroFilters'

export const metadata = {
  title: 'Guide des bistrots parisiens — Pudlowski',
  description: 'Tous les bistrots, brasseries et tables sélectionnés par Gilles Pudlowski à Paris.',
}

const CUISINE_OPTIONS = [
  'Bistrot traditionnel', 'Brasserie', 'Bar à vins',
  'Gastronomique', 'Cuisine du marché', 'Fruits de mer',
  'Bistronomique', 'Café parisien',
]

export default async function BistrListPage({ searchParams }) {
  const page = parseInt(searchParams?.page || '1', 10)
  const params = {
    page,
    limit: 20,
    arrondissement: searchParams?.arrondissement || undefined,
    cuisine_type: searchParams?.cuisine_type || undefined,
    price_range: searchParams?.price_range || undefined,
    rating_min: searchParams?.rating_min || undefined,
    sort: searchParams?.sort || 'rating_desc',
  }

  let data = { items: [], total: 0, page: 1, pages: 1 }
  try {
    data = await getBistros(params)
  } catch {
    // API indisponible
  }

  return (
    <section className="section">
      <div className="container">
        <p className="section-sub">Sélection complète</p>
        <h1 className="section-title">Guide des bistrots parisiens</h1>
        <p style={{ color: '#6b6460', marginBottom: '2rem', fontSize: '0.9rem' }}>
          {data.total} adresse{data.total > 1 ? 's' : ''} répertoriée{data.total > 1 ? 's' : ''}
        </p>

        <BistroFilters searchParams={searchParams} cuisineOptions={CUISINE_OPTIONS} />

        {data.items.length > 0 ? (
          <div className="bistro-grid">
            {data.items.map(b => <BistroCard key={b.id} {...b} />)}
          </div>
        ) : (
          <p style={{ color: '#a09890', padding: '2rem 0' }}>Aucun résultat pour ces filtres.</p>
        )}

        <BistroPagination currentPage={page} totalPages={data.pages} searchParams={searchParams} />
      </div>
    </section>
  )
}
