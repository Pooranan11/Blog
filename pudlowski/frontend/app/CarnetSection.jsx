'use client'
import { useState, useRef, useCallback } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { ARR_COLORS, stars } from '@/lib/utils'

const MapView = dynamic(() => import('@/components/MapView'), { ssr: false })

export default function CarnetSection({ bistros = [] }) {
  const [selected,  setSelected]  = useState(null)
  const [mapCenter, setMapCenter] = useState([48.8566, 2.3522])
  const [mapZoom,   setMapZoom]   = useState(13)
  const sidebarRef = useRef(null)

  const handleMarkerClick = useCallback((bistro) => {
    setSelected(bistro)
    const el = document.getElementById(`carnet-${bistro.id}`)
    if (el && sidebarRef.current) {
      sidebarRef.current.scrollTo({ top: el.offsetTop - 60, behavior: 'smooth' })
    }
  }, [])

  function handleItemClick(bistro) {
    setSelected(prev => prev?.id === bistro.id ? null : bistro)
    if (bistro.latitude && bistro.longitude) {
      setMapCenter([bistro.latitude, bistro.longitude])
      setMapZoom(16)
    }
  }

  return (
    <section style={{
      background: [
        'radial-gradient(100% 100% at 100% 0, #96281b 4%, #f0d9c0 4% 14%, #96281b 14% 24%, #f0d9c0 22% 34%, #96281b 34% 44%, #f0d9c0 44% 56%, #96281b 56% 66%, #f0d9c0 66% 76%, #96281b 76% 86%, #f0d9c0 86% 96%, #0008 96%, #0000)',
        'radial-gradient(100% 100% at 0 100%, #0000, #0008 4%, #f0d9c0 4% 14%, #96281b 14% 24%, #f0d9c0 22% 34%, #96281b 34% 44%, #f0d9c0 44% 56%, #96281b 56% 66%, #f0d9c0 66% 76%, #96281b 76% 86%, #f0d9c0 86% 96%, #96281b 96%) #96281b',
      ].join(', '),
      backgroundSize: '20px 20px',
      padding: '4rem 2rem',
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>

        {/* En-tête */}
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '2.5rem', gap: '1rem' }}>
          <div>
            <p style={{ fontSize: '0.62rem', textTransform: 'uppercase', letterSpacing: '0.2em', color: 'rgba(240,210,200,0.6)', marginBottom: '0.6rem' }}>
              Sélection Pudlowski
            </p>
            <h2 style={{ fontFamily: 'Georgia, serif', fontSize: 'clamp(1.5rem, 3vw, 2.2rem)', fontWeight: 400, color: '#faf8f5', margin: 0, lineHeight: 1.2 }}>
              Mon carnet de voyage
            </h2>
            <p style={{ fontSize: '0.82rem', color: 'rgba(240,210,200,0.5)', marginTop: '0.5rem' }}>
              Les adresses coups de cœur, à explorer au fil de vos promenades parisiennes.
            </p>
          </div>
          <Link href="/carte" style={{
            fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.1em',
            color: 'rgba(240,210,200,0.45)', whiteSpace: 'nowrap', flexShrink: 0,
          }}>
            Carte complète →
          </Link>
        </div>

        {/* Corps : carte + sidebar — sans aucune bordure */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 280px',
          height: '480px',
          overflow: 'hidden',
          borderRadius: '2px',
        }}>

          {/* ── CARTE ── */}
          <div style={{ position: 'relative' }}>
            <MapView
              bistros={bistros}
              center={mapCenter}
              zoom={mapZoom}
              onMarkerClick={handleMarkerClick}
            />
          </div>

          {/* ── SIDEBAR ivoire ── */}
          <div style={{ display: 'flex', flexDirection: 'column', background: '#f8f5f0' }}>

            {/* Header */}
            <div style={{ padding: '1rem 1.25rem 0.75rem', flexShrink: 0 }}>
              <p style={{ fontSize: '0.6rem', textTransform: 'uppercase', letterSpacing: '0.15em', color: '#a09890', margin: 0 }}>
                {bistros.length} adresses
              </p>
            </div>

            {/* Liste scrollable */}
            <div ref={sidebarRef} style={{ overflowY: 'auto', flex: 1 }}>
              {bistros.map((b, i) => {
                const color    = ARR_COLORS[(b.arrondissement || 1) - 1]
                const isActive = selected?.id === b.id

                return (
                  <div
                    key={b.id}
                    id={`carnet-${b.id}`}
                    onClick={() => handleItemClick(b)}
                    style={{
                      padding: '0.85rem 1.25rem',
                      borderLeft: `3px solid ${isActive ? color : 'transparent'}`,
                      background: isActive ? '#fff' : 'transparent',
                      cursor: 'pointer',
                      transition: 'background 0.15s, border-color 0.15s',
                      borderBottom: i < bistros.length - 1 ? '1px solid #f0ece6' : 'none',
                      boxShadow: isActive ? '0 2px 8px rgba(0,0,0,0.05)' : 'none',
                    }}
                  >
                    {/* Nom */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <div style={{
                        width: '8px', height: '8px', borderRadius: '50%',
                        background: color, flexShrink: 0, opacity: isActive ? 1 : 0.5,
                        transition: 'opacity 0.15s',
                      }} />
                      <p style={{
                        fontFamily: 'Georgia, serif', fontSize: '0.85rem',
                        color: isActive ? '#1a1a1a' : '#6b6460',
                        margin: 0, lineHeight: 1.3,
                        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                        flex: 1, transition: 'color 0.15s',
                      }}>
                        {b.name}
                      </p>
                    </div>

                    {/* Meta */}
                    <p style={{ fontSize: '0.67rem', color: '#a09890', margin: '0.2rem 0 0 1.35rem' }}>
                      {b.arrondissement}e · {b.cuisine_type}
                    </p>

                    {/* Détail étendu */}
                    {isActive && (
                      <div style={{ marginTop: '0.65rem', marginLeft: '1.35rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                        <span style={{ fontSize: '0.75rem', color: '#c0392b' }}>
                          {stars(b.rating)}
                          <span style={{ color: '#a09890', fontSize: '0.65rem', marginLeft: '0.4rem' }}>{b.rating}/5</span>
                        </span>
                        {b.address && (
                          <p style={{ fontSize: '0.68rem', color: '#6b6460', margin: 0, lineHeight: 1.5 }}>{b.address}</p>
                        )}
                        {b.description && (
                          <p style={{
                            fontSize: '0.67rem', color: '#6b6460', margin: 0,
                            lineHeight: 1.5, fontStyle: 'italic',
                            display: '-webkit-box', WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical', overflow: 'hidden',
                          }}>
                            {b.description}
                          </p>
                        )}
                        <Link href={`/bistros/${b.slug}`} style={{
                          fontSize: '0.62rem', textTransform: 'uppercase',
                          letterSpacing: '0.1em', color: '#c0392b', marginTop: '0.1rem',
                        }}>
                          Voir la fiche →
                        </Link>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            {/* Pied */}
            <div style={{ padding: '0.85rem 1.25rem', flexShrink: 0 }}>
              <Link href="/bistros" style={{
                fontSize: '0.62rem', textTransform: 'uppercase', letterSpacing: '0.1em',
                color: '#a09890', display: 'flex', alignItems: 'center', gap: '0.4rem',
              }}>
                <span style={{ color: '#c0392b' }}>→</span>
                Voir toutes les adresses
              </Link>
            </div>
          </div>
        </div>

        {/* Légende arrondissements */}
        <div style={{ marginTop: '1.25rem', display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          {Array.from({ length: 20 }, (_, i) => i + 1).map(n => (
            <div key={n} style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: ARR_COLORS[n - 1] }} />
              <span style={{ fontSize: '0.58rem', color: 'rgba(240,210,200,0.5)' }}>{n}e</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
