import { getBistros } from '@/lib/api'
import { MOCK_BISTROS } from '@/lib/mockBistros'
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

function applyMockFilters(bistros, params) {
  let list = [...bistros]
  if (params.arrondissement) list = list.filter(b => b.arrondissement === Number(params.arrondissement))
  if (params.cuisine_type)   list = list.filter(b => b.cuisine_type === params.cuisine_type)
  if (params.price_range)    list = list.filter(b => b.price_range === Number(params.price_range))
  if (params.rating_min)     list = list.filter(b => b.rating >= Number(params.rating_min))
  if (params.sort === 'name_asc') list.sort((a, b) => a.name.localeCompare(b.name))
  else list.sort((a, b) => b.rating - a.rating)
  return { items: list, total: list.length, page: 1, pages: 1 }
}

export default async function BistroListPage({ searchParams }) {
  const page = parseInt(searchParams?.page || '1', 10)
  const params = {
    page,
    limit: 20,
    arrondissement: searchParams?.arrondissement || undefined,
    cuisine_type:   searchParams?.cuisine_type   || undefined,
    price_range:    searchParams?.price_range    || undefined,
    rating_min:     searchParams?.rating_min     || undefined,
    sort:           searchParams?.sort           || 'rating_desc',
  }

  let data
  try {
    data = await getBistros(params)
  } catch {
    data = applyMockFilters(MOCK_BISTROS, params)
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
