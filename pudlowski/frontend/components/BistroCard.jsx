import Link from 'next/link'
import StarRating from './StarRating'
import { ARR_COLORS, priceLabel } from '@/lib/utils'

export default function BistroCard({ id, name, slug, arrondissement, cuisine_type, price_range, rating, description, is_featured }) {
  const color = ARR_COLORS[(arrondissement || 1) - 1]
  const initials = name
    .split(' ')
    .filter(w => w.length > 2)
    .slice(0, 2)
    .map(w => w[0].toUpperCase())
    .join('')

  return (
    <article className="bistro-card">
      <div className="card-thumb" style={{ background: `linear-gradient(135deg, ${color}cc, ${color}55)` }}>
        {initials}
      </div>
      <div className="card-body">
        <div className="card-meta">
          {arrondissement}e arr. · {cuisine_type}
          {is_featured && <span className="badge-featured" style={{ marginLeft: '0.5rem' }}>Coup de cœur</span>}
        </div>
        <h3 className="card-name">{name}</h3>
        <p className="card-desc">{description}</p>
        <div className="card-footer">
          <StarRating rating={rating || 0} />
          <span className="card-price">{priceLabel(price_range)}</span>
          <Link href={`/bistros/${slug}`} className="card-link">Lire →</Link>
        </div>
      </div>
    </article>
  )
}
