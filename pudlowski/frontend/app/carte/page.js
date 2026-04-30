'use client'
import { useState, useEffect, useCallback } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { getBistros, getNearby } from '@/lib/api'
import { ARR_COLORS, stars, priceLabel } from '@/lib/utils'

const MapView = dynamic(() => import('@/components/MapView'), { ssr: false })

const RADIUS_OPTIONS = [
  { label: '500 m', value: 0.5 },
  { label: '1 km', value: 1.0 },
  { label: '2 km', value: 2.0 },
  { label: '5 km', value: 5.0 },
]

export default function CartePage() {
  const [bistros, setBistros] = useState([])
  const [center, setCenter] = useState([48.8566, 2.3522])
  const [radius, setRadius] = useState(1.0)
  const [userPos, setUserPos] = useState(null)
  const [pinPosition, setPinPosition] = useState(null)
  const [loading, setLoading] = useState(true)
  const [locating, setLocating] = useState(false)
  const [selected, setSelected] = useState(null)
  const [geoError, setGeoError] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [searching, setSearching] = useState(false)
  const [searchError, setSearchError] = useState(null)

  useEffect(() => {
    getBistros({ limit: 50, sort: 'rating_desc' })
      .then(data => setBistros(data.items))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  async function locate() {
    if (!navigator.geolocation) {
      setGeoError('Géolocalisation non supportée.')
      return
    }
    setLocating(true)
    setGeoError(null)
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        const pos = [coords.latitude, coords.longitude]
        setUserPos(pos)
        setPinPosition(null)
        setCenter(pos)
        const nearby = await getNearby(coords.latitude, coords.longitude, radius).catch(() => [])
        setBistros(nearby)
        setLocating(false)
      },
      (err) => {
        if (err.code === 1) {
          setGeoError('permission_denied')
        } else if (err.code === 2) {
          setGeoError('Position indisponible. Réessayez.')
        } else {
          setGeoError('Délai dépassé. Réessayez.')
        }
        setLocating(false)
      },
      { timeout: 8000, maximumAge: 30000 }
    )
  }

  async function searchAddress() {
    const q = searchQuery.trim()
    if (!q) return
    setSearching(true)
    setSearchError(null)
    try {
      const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&limit=1&countrycodes=fr`
      const res = await fetch(url, { headers: { 'Accept-Language': 'fr' } })
      const data = await res.json()
      if (!data.length) {
        setSearchError('Adresse introuvable.')
        return
      }
      const { lat, lon, display_name } = data[0]
      const pos = [parseFloat(lat), parseFloat(lon), display_name]
      setPinPosition(pos)
      setUserPos(null)
      setCenter([parseFloat(lat), parseFloat(lon)])
      const nearby = await getNearby(parseFloat(lat), parseFloat(lon), radius).catch(() => [])
      setBistros(nearby)
    } catch {
      setSearchError('Erreur de recherche. Réessayez.')
    } finally {
      setSearching(false)
    }
  }

  async function handleMapClick(lat, lng) {
    const pos = [lat, lng, 'Position sélectionnée']
    setPinPosition(pos)
    setUserPos(null)
    setCenter([lat, lng])
    setGeoError(null)
    const nearby = await getNearby(lat, lng, radius).catch(() => [])
    setBistros(nearby)
  }

  async function applyRadius(r) {
    setRadius(r)
    const anchor = pinPosition || userPos
    if (!anchor) return
    const nearby = await getNearby(anchor[0], anchor[1], r).catch(() => [])
    setBistros(nearby)
  }

  async function resetAll() {
    setUserPos(null)
    setPinPosition(null)
    setSelected(null)
    setGeoError(null)
    setSearchQuery('')
    setSearchError(null)
    setLoading(true)
    setCenter([48.8566, 2.3522])
    const data = await getBistros({ limit: 50, sort: 'rating_desc' }).catch(() => ({ items: [] }))
    setBistros(data.items)
    setLoading(false)
  }

  const handleMarkerClick = useCallback((bistro) => {
    setSelected(bistro)
  }, [])

  const hasAnchor = userPos || pinPosition
  const color = selected ? ARR_COLORS[(selected.arrondissement || 1) - 1] : '#1a1a1a'

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 56px)', position: 'relative' }}>

      {/* ── PANNEAU CONTRÔLES (gauche flottant) ── */}
      <div style={{
        position: 'absolute',
        top: '1rem',
        left: '1rem',
        zIndex: 1000,
        background: '#0a0a0a',
        color: '#fafaf8',
        padding: '1.25rem',
        minWidth: '220px',
        maxWidth: '240px',
        boxShadow: '0 4px 24px rgba(0,0,0,0.25)',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.75rem',
      }}>
        <p style={{
          fontSize: '0.6rem',
          textTransform: 'uppercase',
          letterSpacing: '0.15em',
          color: '#6b6460',
          margin: 0,
        }}>
          Carte interactive
        </p>

        {/* Recherche d'adresse */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
          <p style={{ fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#6b6460', margin: 0 }}>
            Recherche d'adresse
          </p>
          <div style={{ display: 'flex', gap: '0.25rem' }}>
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && searchAddress()}
              placeholder="Rue, quartier, ville…"
              style={{
                flex: 1,
                background: '#1a1a1a',
                border: '1px solid #2c2c2c',
                color: '#fafaf8',
                padding: '0.45rem 0.6rem',
                fontSize: '0.72rem',
                outline: 'none',
                minWidth: 0,
              }}
            />
            <button
              onClick={searchAddress}
              disabled={searching}
              style={{
                background: searching ? '#333' : '#c0392b',
                color: 'white',
                border: 'none',
                padding: '0.45rem 0.6rem',
                cursor: searching ? 'not-allowed' : 'pointer',
                fontSize: '0.8rem',
                flexShrink: 0,
              }}
            >
              {searching ? '…' : '→'}
            </button>
          </div>
          {searchError && (
            <p style={{ color: '#c0392b', fontSize: '0.7rem', margin: 0 }}>{searchError}</p>
          )}
        </div>

        <div style={{ borderTop: '1px solid #1e1e1e' }} />

        <button
          onClick={locate}
          disabled={locating}
          style={{
            background: locating ? '#333' : 'transparent',
            color: locating ? '#a09890' : '#fafaf8',
            border: '1px solid #2c2c2c',
            padding: '0.5rem 0.75rem',
            cursor: locating ? 'not-allowed' : 'pointer',
            fontSize: '0.72rem',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
          }}
        >
          <span style={{ fontSize: '0.9rem', color: '#2563eb' }}>◎</span>
          {locating ? 'Localisation…' : 'Me localiser'}
        </button>

        {geoError === 'permission_denied' ? (
          <div style={{ background: '#1a0a0a', border: '1px solid #3a1a1a', padding: '0.65rem', fontSize: '0.7rem', lineHeight: 1.5 }}>
            <p style={{ color: '#c0392b', marginBottom: '0.4rem', fontWeight: 500 }}>Localisation bloquée</p>
            <p style={{ color: '#a09890', margin: 0 }}>
              Utilisez la recherche ou <strong style={{ color: '#fafaf8' }}>cliquez sur la carte</strong>.
            </p>
          </div>
        ) : geoError ? (
          <p style={{ color: '#c0392b', fontSize: '0.75rem', margin: 0 }}>{geoError}</p>
        ) : null}

        <p style={{ fontSize: '0.65rem', color: '#3a3a3a', margin: 0, lineHeight: 1.4 }}>
          Ou cliquez directement sur la carte pour centrer la recherche.
        </p>

        {hasAnchor && (
          <>
            <div>
              <p style={{ fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#6b6460', marginBottom: '0.4rem' }}>
                Rayon de recherche
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.25rem' }}>
                {RADIUS_OPTIONS.map(r => (
                  <button
                    key={r.value}
                    onClick={() => applyRadius(r.value)}
                    style={{
                      border: '1px solid',
                      borderColor: radius === r.value ? '#c0392b' : '#2c2c2c',
                      background: radius === r.value ? '#c0392b' : 'transparent',
                      color: radius === r.value ? 'white' : '#a09890',
                      padding: '0.35rem 0',
                      cursor: 'pointer',
                      fontSize: '0.72rem',
                      letterSpacing: '0.05em',
                    }}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={resetAll}
              style={{
                background: 'transparent',
                border: '1px solid #2c2c2c',
                color: '#6b6460',
                padding: '0.4rem',
                cursor: 'pointer',
                fontSize: '0.7rem',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
              }}
            >
              Réinitialiser
            </button>
          </>
        )}

        <div style={{ borderTop: '1px solid #1e1e1e', paddingTop: '0.5rem' }}>
          <p style={{ fontSize: '0.75rem', color: '#6b6460', margin: 0 }}>
            {loading ? (
              <span style={{ color: '#6b6460' }}>Chargement…</span>
            ) : (
              <>
                <span style={{ color: '#fafaf8', fontFamily: 'Georgia, serif', fontSize: '1rem' }}>
                  {bistros.length}
                </span>
                {' '}adresse{bistros.length > 1 ? 's' : ''}
                {hasAnchor && ` · ${radius < 1 ? radius * 1000 + ' m' : radius + ' km'}`}
              </>
            )}
          </p>
        </div>

        {/* Légende */}
        <div style={{ borderTop: '1px solid #1e1e1e', paddingTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.7rem', color: '#6b6460' }}>
            <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#c0392b', border: '2px solid white', flexShrink: 0 }} />
            Bistrot
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.7rem', color: '#6b6460' }}>
            <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#2563eb', border: '2px solid white', flexShrink: 0 }} />
            Votre position
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.7rem', color: '#6b6460' }}>
            <div style={{ width: 0, height: 0, borderLeft: '5px solid transparent', borderRight: '5px solid transparent', borderTop: '10px solid #c0392b', flexShrink: 0 }} />
            Adresse recherchée
          </div>
        </div>
      </div>

      {/* ── CARTE ── */}
      <div style={{ flex: 1, position: 'relative' }}>
        {!hasAnchor && !geoError && (
          <div style={{
            position: 'absolute',
            bottom: '1.5rem',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 1000,
            background: '#0a0a0a',
            color: '#fafaf8',
            padding: '0.6rem 1.25rem',
            fontSize: '0.75rem',
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            pointerEvents: 'none',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            whiteSpace: 'nowrap',
          }}>
            <span style={{ color: '#c0392b' }}>+</span>
            Cliquez sur la carte ou recherchez une adresse
          </div>
        )}
        <MapView
          bistros={bistros}
          center={center}
          zoom={13}
          userPosition={userPos}
          pinPosition={pinPosition}
          onMarkerClick={handleMarkerClick}
          onMapClick={handleMapClick}
        />
      </div>

      {/* ── PANNEAU DÉTAIL BISTRO (droite) ── */}
      <div style={{
        width: selected ? '320px' : '0',
        overflow: 'hidden',
        transition: 'width 0.3s ease',
        background: '#fafaf8',
        borderLeft: selected ? '1px solid #e8e4df' : 'none',
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'column',
      }}>
        {selected && (
          <>
            <div style={{
              height: '140px',
              background: `linear-gradient(135deg, ${color}cc, ${color}44)`,
              position: 'relative',
              flexShrink: 0,
            }}>
              <button
                onClick={() => setSelected(null)}
                style={{
                  position: 'absolute',
                  top: '0.75rem',
                  right: '0.75rem',
                  background: 'rgba(0,0,0,0.4)',
                  border: 'none',
                  color: 'white',
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  cursor: 'pointer',
                  fontSize: '0.9rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                ✕
              </button>
              <div style={{ position: 'absolute', bottom: '0.75rem', left: '1rem' }}>
                <span style={{
                  background: '#c0392b',
                  color: 'white',
                  fontSize: '0.6rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.1em',
                  padding: '0.15rem 0.4rem',
                }}>
                  {selected.arrondissement}e arr.
                </span>
              </div>
            </div>

            <div style={{ padding: '1.5rem', flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <h2 style={{
                  fontFamily: 'Georgia, serif',
                  fontSize: '1.2rem',
                  fontWeight: 400,
                  lineHeight: 1.3,
                  color: '#0a0a0a',
                  margin: 0,
                }}>
                  {selected.name}
                </h2>
                <p style={{ fontSize: '0.75rem', color: '#a09890', marginTop: '0.25rem' }}>
                  {selected.quartier} · {selected.cuisine_type}
                </p>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ color: '#c0392b', fontSize: '1rem', letterSpacing: '0.05em' }}>
                  {stars(selected.rating)}
                </span>
                <span style={{ color: '#6b6460', fontSize: '0.85rem', fontFamily: 'Georgia, serif' }}>
                  {priceLabel(selected.price_range)}
                </span>
              </div>

              {selected.description && (
                <p style={{
                  fontSize: '0.82rem',
                  color: '#2c2824',
                  lineHeight: 1.7,
                  borderLeft: '2px solid #c0392b',
                  paddingLeft: '0.75rem',
                  fontStyle: 'italic',
                }}>
                  {selected.description}
                </p>
              )}

              {selected.review_text && (
                <div>
                  <p style={{ fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#a09890', marginBottom: '0.4rem' }}>
                    Critique Pudlowski
                  </p>
                  <p style={{
                    fontSize: '0.82rem',
                    color: '#6b6460',
                    lineHeight: 1.7,
                    display: '-webkit-box',
                    WebkitLineClamp: 4,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}>
                    {selected.review_text}
                  </p>
                </div>
              )}

              {selected.address && (
                <div style={{
                  background: '#f5f2ed',
                  padding: '0.75rem',
                  fontSize: '0.78rem',
                  color: '#6b6460',
                  lineHeight: 1.5,
                }}>
                  <span style={{ display: 'block', fontSize: '0.6rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#a09890', marginBottom: '0.25rem' }}>Adresse</span>
                  {selected.address}
                </div>
              )}

              {selected.distance_m != null && (
                <p style={{ fontSize: '0.75rem', color: '#2563eb' }}>
                  ◎ À {selected.distance_m < 1000
                    ? `${Math.round(selected.distance_m)} m`
                    : `${(selected.distance_m / 1000).toFixed(1)} km`} de vous
                </p>
              )}

              <Link
                href={`/bistros/${selected.slug}`}
                style={{
                  display: 'block',
                  textAlign: 'center',
                  background: '#0a0a0a',
                  color: 'white',
                  padding: '0.75rem',
                  fontSize: '0.75rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.1em',
                  marginTop: 'auto',
                }}
              >
                Voir la fiche complète →
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
