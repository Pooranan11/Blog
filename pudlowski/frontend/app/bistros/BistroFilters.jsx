'use client'
import { useRouter, usePathname } from 'next/navigation'

export default function BistroFilters({ searchParams = {}, cuisineOptions = [] }) {
  const router = useRouter()
  const pathname = usePathname()

  function update(key, value) {
    const params = new URLSearchParams(searchParams)
    if (value) params.set(key, value)
    else params.delete(key)
    params.delete('page')
    router.push(`${pathname}?${params.toString()}`)
  }

  return (
    <div className="filters-bar">
      <select
        value={searchParams.arrondissement || ''}
        onChange={e => update('arrondissement', e.target.value)}
        aria-label="Arrondissement"
      >
        <option value="">Tous arrondissements</option>
        {Array.from({ length: 20 }, (_, i) => i + 1).map(n => (
          <option key={n} value={n}>{n}e</option>
        ))}
      </select>

      <select
        value={searchParams.cuisine_type || ''}
        onChange={e => update('cuisine_type', e.target.value)}
        aria-label="Type de cuisine"
      >
        <option value="">Tous types</option>
        {cuisineOptions.map(c => <option key={c} value={c}>{c}</option>)}
      </select>

      <select
        value={searchParams.price_range || ''}
        onChange={e => update('price_range', e.target.value)}
        aria-label="Prix"
      >
        <option value="">Tous prix</option>
        <option value="1">€</option>
        <option value="2">€€</option>
        <option value="3">€€€</option>
        <option value="4">€€€€</option>
      </select>

      <select
        value={searchParams.rating_min || ''}
        onChange={e => update('rating_min', e.target.value)}
        aria-label="Note minimum"
      >
        <option value="">Toutes notes</option>
        <option value="3">≥ 3 ★</option>
        <option value="3.5">≥ 3.5 ★</option>
        <option value="4">≥ 4 ★</option>
        <option value="4.5">≥ 4.5 ★</option>
      </select>

      <select
        value={searchParams.sort || 'rating_desc'}
        onChange={e => update('sort', e.target.value)}
        aria-label="Tri"
      >
        <option value="rating_desc">Mieux notés</option>
        <option value="name_asc">Alphabétique</option>
        <option value="newest">Récents</option>
      </select>
    </div>
  )
}
