import { getBistro, getAllSlugs } from '@/lib/api'
import { MOCK_BISTROS } from '@/lib/mockBistros'
import { notFound } from 'next/navigation'
import BistroCard from '@/components/BistroCard'
import StarRating from '@/components/StarRating'
import FavoriteButton from '@/components/FavoriteButton'
import dynamic from 'next/dynamic'
import Script from 'next/script'
import { priceLabel } from '@/lib/utils'

const MapView = dynamic(() => import('@/components/MapView'), { ssr: false })

export const revalidate = 3600

export async function generateStaticParams() {
  try {
    const slugs = await getAllSlugs()
    return slugs.map(({ slug }) => ({ slug }))
  } catch {
    return []
  }
}

export async function generateMetadata({ params }) {
  try {
    const bistro = await getBistro(params.slug)
    return {
      title: `${bistro.name} — Critique Pudlowski | Guide Gastronomique Paris`,
      description: bistro.description?.slice(0, 155) || '',
      alternates: { canonical: `https://pudlowski.com/bistros/${bistro.slug}` },
      openGraph: {
        title: bistro.name,
        description: bistro.description?.slice(0, 155) || '',
        type: 'website',
      },
    }
  } catch {
    return { title: 'Pudlowski' }
  }
}

export default async function BistrDetailPage({ params }) {
  let bistro
  try {
    bistro = await getBistro(params.slug)
  } catch (e) {
    if (e.status === 404) notFound()
    bistro = MOCK_BISTROS.find(b => b.slug === params.slug) ?? null
    if (!bistro) notFound()
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    name: bistro.name,
    description: bistro.description,
    address: {
      '@type': 'PostalAddress',
      streetAddress: bistro.address,
      addressLocality: 'Paris',
      postalCode: `750${String(bistro.arrondissement).padStart(2, '0')}`,
      addressCountry: 'FR',
    },
    geo: bistro.latitude && bistro.longitude ? {
      '@type': 'GeoCoordinates',
      latitude: bistro.latitude,
      longitude: bistro.longitude,
    } : undefined,
    aggregateRating: bistro.rating ? {
      '@type': 'AggregateRating',
      ratingValue: String(bistro.rating),
      bestRating: '5',
      worstRating: '0',
      reviewCount: '1',
    } : undefined,
    priceRange: priceLabel(bistro.price_range),
    servesCuisine: bistro.cuisine_type,
  }

  return (
    <>
      <Script
        id="json-ld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="bistro-detail-header">
        <div className="container">
          <p className="bistro-arrond">{bistro.arrondissement}e arrondissement · {bistro.quartier}</p>
          <h1 className="bistro-name">{bistro.name}</h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
            <StarRating rating={bistro.rating || 0} />
            <span className="price-tag">{priceLabel(bistro.price_range)}</span>
            <span style={{ color: '#6b6460', fontSize: '0.85rem' }}>{bistro.cuisine_type}</span>
          </div>
          <FavoriteButton bistroId={bistro.id} />
        </div>
      </div>

      <section className="section">
        <div className="container" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem' }}>
          <div>
            <h2 style={{ fontFamily: 'Georgia,serif', fontWeight: 400, fontSize: '1.25rem', marginBottom: '1rem' }}>
              La maison
            </h2>
            <p style={{ lineHeight: 1.8, color: '#2c2824', marginBottom: '2rem' }}>{bistro.description}</p>

            <h2 style={{ fontFamily: 'Georgia,serif', fontWeight: 400, fontSize: '1.25rem', marginBottom: '1rem' }}>
              Critique Pudlowski
            </h2>
            <p className="bistro-review">{bistro.review_text}</p>

            <div style={{ marginTop: '2rem', padding: '1.5rem', background: '#f5f2ed', fontSize: '0.85rem', lineHeight: 1.7 }}>
              <strong>Adresse</strong><br />
              {bistro.address}
            </div>
          </div>

          <div>
            {bistro.latitude && bistro.longitude && (
              <div style={{ height: '320px', border: '1px solid #e0dbd3', marginBottom: '2rem' }}>
                <MapView
                  bistros={[bistro]}
                  center={[bistro.latitude, bistro.longitude]}
                  zoom={15}
                />
              </div>
            )}
          </div>
        </div>
      </section>

      {bistro.similar?.length > 0 && (
        <section className="section section-cream">
          <div className="container">
            <p className="section-sub">Dans le même secteur</p>
            <h2 className="section-title">À découvrir aussi</h2>
            <div className="bistro-grid">
              {bistro.similar.map(b => <BistroCard key={b.id} {...b} />)}
            </div>
          </div>
        </section>
      )}
    </>
  )
}
