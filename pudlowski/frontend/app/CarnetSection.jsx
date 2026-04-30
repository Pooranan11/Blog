'use client'
import { useState, useRef, useCallback } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { ARR_COLORS, stars } from '@/lib/utils'

const MapView = dynamic(() => import('@/components/MapView'), { ssr: false })

export default function CarnetSection({ bistros = [] }) {
  const [selected, setSelected]     = useState(null)
  const [mapCenter, setMapCenter]   = useState([48.8566, 2.3522])
  const [mapZoom, setMapZoom]       = useState(13)
  const sidebarRef                  = useRef(null)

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

  if (!bistros.length) return null

  return (
    <section style={{ background: '#0d0d0d', padding: '4rem 2rem' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>

        {/* En-tête */}
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '2rem', gap: '1rem' }}>
          <div>
            <p style={{ fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.18em', color: '#c0392b', marginBottom: '0.5rem' }}>
              Sélection Pudlowski
            </p>
            <h2 style={{ fontFamily: 'Georgia, serif', fontSize: 'clamp(1.5rem, 3vw, 2.2rem)', fontWeight: 400, color: '#fafaf8', margin: 0, lineHeight: 1.2 }}>
              Mon carnet de voyage
            </h2>
            <p style={{ fontSize: '0.82rem', color: '#4a4a4a', marginTop: '0.5rem' }}>
              Les adresses coups de cœur à explorer au fil de vos promenades parisiennes.
            </p>
          </div>
          <Link href="/carte" style={{
            fontSize: '0.68rem',
            textTransform: 'uppercase',
            letterSpacing: '0.1em',
            color: '#6b6460',
            border: '1px solid #2c2c2c',
            padding: '0.5rem 1rem',
            whiteSpace: 'nowrap',
            flexShrink: 0,
            transition: 'color 0.2s',
          }}>
            Carte complète →
          </Link>
        </div>

        {/* Corps : carte + sidebar */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 300px',
          height: '500px',
          border: '1px solid #1e1e1e',
          overflow: 'hidden',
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

          {/* ── SIDEBAR ── */}
          <div style={{ display: 'flex', flexDirection: 'column', borderLeft: '1px solid #1e1e1e', background: '#111' }}>

            {/* Header sidebar */}
            <div style={{ padding: '0.85rem 1.1rem', borderBottom: '1px solid #1e1e1e', flexShrink: 0 }}>
              <p style={{ fontSize: '0.58rem', textTransform: 'uppercase', letterSpacing: '0.15em', color: '#3a3a3a', margin: 0 }}>
                {bistros.length} adresses sélectionnées
              </p>
            </div>

            {/* Liste scrollable */}
            <div ref={sidebarRef} style={{ overflowY: 'auto', flex: 1 }}>
              {bistros.map(b => {
                const color = ARR_COLORS[(b.arrondissement || 1) - 1]
                const isActive = selected?.id === b.id

                return (
                  <div
                    key={b.id}
                    id={`carnet-${b.id}`}
                    onClick={() => handleItemClick(b)}
                    style={{
                      padding: '0.8rem 1.1rem',
                      borderBottom: '1px solid #161616',
                      borderLeft: `3px solid ${isActive ? color : 'transparent'}`,
                      background: isActive ? '#1a1a1a' : 'transparent',
                      cursor: 'pointer',
                      transition: 'background 0.15s, border-color 0.15s',
                    }}
                  >
                    {/* Ligne principale */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                      <div style={{
                        width: '9px', height: '9px',
                        borderRadius: '50%',
                        background: color,
                        border: '1.5px solid rgba(255,255,255,0.15)',
                        flexShrink: 0,
                      }} />
                      <p style={{
                        fontFamily: 'Georgia, serif',
                        fontSize: '0.83rem',
                        color: isActive ? '#fafaf8' : '#888',
                        margin: 0,
                        lineHeight: 1.25,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        flex: 1,
                        transition: 'color 0.15s',
                      }}>
                        {b.name}
                      </p>
                    </div>

                    {/* Sous-titre */}
                    <p style={{ fontSize: '0.67rem', color: '#3a3a3a', margin: '0.22rem 0 0 1.35rem', lineHeight: 1.3 }}>
                      {b.arrondissement}e · {b.cuisine_type}
                    </p>

                    {/* Détail étendu si actif */}
                    {isActive && (
                      <div style={{ marginTop: '0.65rem', marginLeft: '1.35rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                        <span style={{ fontSize: '0.75rem', color: '#c0392b', letterSpacing: '0.03em' }}>
                          {stars(b.rating)}
                          <span style={{ color: '#555', fontSize: '0.65rem', marginLeft: '0.4rem' }}>{b.rating}/5</span>
                        </span>
                        {b.address && (
                          <p style={{ fontSize: '0.67rem', color: '#5a5a5a', margin: 0, lineHeight: 1.5 }}>
                            {b.address}
                          </p>
                        )}
                        {b.description && (
                          <p style={{
                            fontSize: '0.67rem',
                            color: '#4a4a4a',
                            margin: 0,
                            lineHeight: 1.5,
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                            fontStyle: 'italic',
                          }}>
                            {b.description}
                          </p>
                        )}
                        <Link href={`/bistros/${b.slug}`} style={{
                          fontSize: '0.6rem',
                          textTransform: 'uppercase',
                          letterSpacing: '0.12em',
                          color: '#c0392b',
                          marginTop: '0.1rem',
                        }}>
                          Voir la fiche →
                        </Link>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            {/* Pied sidebar */}
            <div style={{ padding: '0.75rem 1.1rem', borderTop: '1px solid #1e1e1e', flexShrink: 0 }}>
              <Link href="/bistros" style={{
                fontSize: '0.62rem',
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                color: '#3a3a3a',
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
              }}>
                <span style={{ color: '#c0392b' }}>→</span>
                Voir toutes les adresses
              </Link>
            </div>
          </div>
        </div>

        {/* Légende couleurs arrondissements */}
        <div style={{ marginTop: '1rem', display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
          {Array.from({ length: 20 }, (_, i) => i + 1).map(n => (
            <div key={n} style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: ARR_COLORS[n - 1] }} />
              <span style={{ fontSize: '0.58rem', color: '#3a3a3a' }}>{n}e</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
