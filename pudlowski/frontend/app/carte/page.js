'use client'
import { useState, useEffect, useCallback, useRef } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { getBistros, getNearby } from '@/lib/api'
import { MOCK_BISTROS } from '@/lib/mockBistros'
import { ARR_COLORS, stars, priceLabel } from '@/lib/utils'

const MapView = dynamic(() => import('@/components/MapView'), { ssr: false })

const RADIUS_OPTIONS = [
  { label: '500 m', value: 0.5 },
  { label: '1 km',  value: 1.0 },
  { label: '2 km',  value: 2.0 },
  { label: '5 km',  value: 5.0 },
]

export default function CartePage() {
  const [bistros,     setBistros]     = useState([])
  const [center,      setCenter]      = useState([48.8566, 2.3522])
  const [radius,      setRadius]      = useState(1.0)
  const [userPos,     setUserPos]     = useState(null)
  const [pinPosition, setPinPosition] = useState(null)
  const [loading,     setLoading]     = useState(true)
  const [locating,    setLocating]    = useState(false)
  const [selected,    setSelected]    = useState(null)
  const [geoError,    setGeoError]    = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [searching,   setSearching]   = useState(false)
  const [searchError, setSearchError] = useState(null)
  const listRef = useRef(null)

  useEffect(() => {
    getBistros({ limit: 50, sort: 'rating_desc' })
      .then(data => setBistros(data.items))
      .catch(() => setBistros(MOCK_BISTROS))
      .finally(() => setLoading(false))
  }, [])

  async function locate() {
    if (!navigator.geolocation) { setGeoError('Géolocalisation non supportée.'); return }
    setLocating(true); setGeoError(null)
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        const pos = [coords.latitude, coords.longitude]
        setUserPos(pos); setPinPosition(null); setCenter(pos)
        const nearby = await getNearby(coords.latitude, coords.longitude, radius).catch(() => [])
        setBistros(nearby); setLocating(false)
      },
      (err) => {
        setGeoError(err.code === 1 ? 'permission_denied' : err.code === 2 ? 'Position indisponible.' : 'Délai dépassé.')
        setLocating(false)
      },
      { timeout: 8000, maximumAge: 30000 }
    )
  }

  async function searchAddress() {
    const q = searchQuery.trim()
    if (!q) return
    setSearching(true); setSearchError(null)
    try {
      const res  = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&limit=1&countrycodes=fr`, { headers: { 'Accept-Language': 'fr' } })
      const data = await res.json()
      if (!data.length) { setSearchError('Adresse introuvable.'); return }
      const { lat, lon, display_name } = data[0]
      const pos = [parseFloat(lat), parseFloat(lon), display_name]
      setPinPosition(pos); setUserPos(null); setCenter([parseFloat(lat), parseFloat(lon)])
      const nearby = await getNearby(parseFloat(lat), parseFloat(lon), radius).catch(() => [])
      setBistros(nearby)
    } catch { setSearchError('Erreur réseau. Réessayez.') }
    finally { setSearching(false) }
  }

  async function handleMapClick(lat, lng) {
    setPinPosition([lat, lng, 'Position sélectionnée']); setUserPos(null)
    setCenter([lat, lng]); setGeoError(null)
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
    setUserPos(null); setPinPosition(null); setSelected(null)
    setGeoError(null); setSearchQuery(''); setSearchError(null)
    setLoading(true); setCenter([48.8566, 2.3522])
    const data = await getBistros({ limit: 50, sort: 'rating_desc' }).catch(() => ({ items: MOCK_BISTROS }))
    setBistros(data.items); setLoading(false)
  }

  const handleMarkerClick = useCallback((bistro) => {
    setSelected(bistro)
    const el = document.getElementById(`item-${bistro.id}`)
    if (el && listRef.current) listRef.current.scrollTo({ top: el.offsetTop - 80, behavior: 'smooth' })
  }, [])

  const hasAnchor = userPos || pinPosition

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 56px)' }}>

      {/* ── CARTE ── */}
      <div style={{ flex: 1, position: 'relative', minWidth: 0 }}>
        <MapView
          bistros={bistros}
          center={center}
          zoom={13}
          userPosition={userPos}
          pinPosition={pinPosition}
          onMarkerClick={handleMarkerClick}
          onMapClick={handleMapClick}
        />
        {!hasAnchor && (
          <div style={{
            position: 'absolute', bottom: '1.5rem', left: '50%',
            transform: 'translateX(-50%)',
            background: 'rgba(248,245,240,0.9)',
            backdropFilter: 'blur(8px)',
            color: '#6b6460',
            padding: '0.5rem 1.1rem',
            fontSize: '0.68rem', letterSpacing: '0.08em',
            textTransform: 'uppercase', pointerEvents: 'none',
            zIndex: 1000, whiteSpace: 'nowrap',
            boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
          }}>
            Cliquez pour rechercher autour d'un point
          </div>
        )}
      </div>

      {/* ── PANNEAU DROIT ivoire ── */}
      <div style={{
        width: '340px',
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'column',
        background: '#f8f5f0',
        boxShadow: '-4px 0 24px rgba(0,0,0,0.08)',
        zIndex: 10,
      }}>

        {/* Header */}
        <div style={{ padding: '1.5rem 1.5rem 1rem' }}>
          <p style={{ fontSize: '0.58rem', textTransform: 'uppercase', letterSpacing: '0.2em', color: '#c0392b', margin: '0 0 0.4rem' }}>
            Carte interactive
          </p>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <span style={{ fontFamily: 'Georgia, serif', fontSize: '1.6rem', color: '#1a1a1a', fontWeight: 400 }}>
              {loading ? '—' : bistros.length}
            </span>
            <span style={{ fontSize: '0.72rem', color: '#a09890' }}>
              adresse{bistros.length !== 1 ? 's' : ''}
              {hasAnchor && ` · ${radius < 1 ? radius * 1000 + ' m' : radius + ' km'}`}
            </span>
          </div>
        </div>

        {/* Recherche */}
        <div style={{ padding: '0 1.5rem 1rem' }}>
          <div style={{
            display: 'flex',
            background: '#fff',
            boxShadow: '0 1px 4px rgba(0,0,0,0.07)',
            overflow: 'hidden',
          }}>
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && searchAddress()}
              placeholder="Adresse, quartier…"
              style={{
                flex: 1, background: 'transparent', border: 'none',
                color: '#1a1a1a', padding: '0.65rem 0.85rem',
                fontSize: '0.78rem', outline: 'none',
                fontFamily: 'inherit',
              }}
            />
            <button
              onClick={searchAddress}
              disabled={searching}
              style={{
                background: searching ? '#e8e4df' : '#c0392b',
                color: 'white', border: 'none',
                padding: '0 1rem',
                cursor: searching ? 'not-allowed' : 'pointer',
                fontSize: '0.85rem', flexShrink: 0,
                transition: 'background 0.2s',
              }}
            >
              {searching ? '…' : '→'}
            </button>
          </div>
          {searchError && (
            <p style={{ color: '#c0392b', fontSize: '0.68rem', margin: '0.4rem 0 0' }}>{searchError}</p>
          )}
        </div>

        {/* Géolocalisation */}
        <div style={{ padding: '0 1.5rem 1rem' }}>
          <button
            onClick={locate}
            disabled={locating}
            style={{
              width: '100%',
              background: '#fff',
              color: locating ? '#a09890' : '#6b6460',
              border: 'none',
              padding: '0.6rem 0.85rem',
              cursor: locating ? 'not-allowed' : 'pointer',
              fontSize: '0.72rem',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              display: 'flex', alignItems: 'center', gap: '0.5rem',
              boxShadow: '0 1px 4px rgba(0,0,0,0.07)',
              transition: 'color 0.2s',
            }}
          >
            <span style={{ fontSize: '1rem', color: locating ? '#a09890' : '#2563eb' }}>◎</span>
            {locating ? 'Localisation…' : 'Me localiser'}
          </button>
          {geoError === 'permission_denied' && (
            <p style={{ color: '#a09890', fontSize: '0.68rem', margin: '0.5rem 0 0', lineHeight: 1.5 }}>
              Localisation bloquée — cliquez sur la carte pour vous situer.
            </p>
          )}
        </div>

        {/* Rayon + reset */}
        {hasAnchor && (
          <div style={{ padding: '0 1.5rem 1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <p style={{ fontSize: '0.58rem', textTransform: 'uppercase', letterSpacing: '0.15em', color: '#a09890', margin: 0 }}>
              Rayon de recherche
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.25rem' }}>
              {RADIUS_OPTIONS.map(r => (
                <button
                  key={r.value}
                  onClick={() => applyRadius(r.value)}
                  style={{
                    background: radius === r.value ? '#c0392b' : '#fff',
                    color:      radius === r.value ? '#fff'    : '#6b6460',
                    border: 'none',
                    padding: '0.4rem 0',
                    cursor: 'pointer',
                    fontSize: '0.68rem',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
                    transition: 'background 0.2s, color 0.2s',
                  }}
                >
                  {r.label}
                </button>
              ))}
            </div>
            <button
              onClick={resetAll}
              style={{
                background: 'none', border: 'none',
                color: '#c0b8b0', padding: '0.2rem 0',
                cursor: 'pointer', fontSize: '0.68rem',
                textTransform: 'uppercase', letterSpacing: '0.08em',
                textAlign: 'left',
              }}
            >
              Réinitialiser
            </button>
          </div>
        )}

        {/* Séparateur */}
        <div style={{ height: '1px', background: '#e8e4df', margin: '0 1.5rem' }} />

        {/* Liste bistros */}
        <div ref={listRef} style={{ flex: 1, overflowY: 'auto' }}>
          {loading ? (
            <p style={{ color: '#c0b8b0', fontSize: '0.78rem', padding: '2rem 1.5rem' }}>Chargement…</p>
          ) : bistros.length === 0 ? (
            <p style={{ color: '#c0b8b0', fontSize: '0.78rem', padding: '2rem 1.5rem', lineHeight: 1.6 }}>
              Aucun bistrot trouvé dans ce rayon.
            </p>
          ) : bistros.map((b, i) => {
            const color    = ARR_COLORS[(b.arrondissement || 1) - 1]
            const isActive = selected?.id === b.id
            return (
              <div
                key={b.id}
                id={`item-${b.id}`}
                onClick={() => setSelected(prev => prev?.id === b.id ? null : b)}
                style={{
                  padding: '1rem 1.5rem',
                  borderLeft: `3px solid ${isActive ? color : 'transparent'}`,
                  background: isActive ? '#fff' : 'transparent',
                  cursor: 'pointer',
                  transition: 'background 0.15s, border-color 0.15s',
                  borderBottom: i < bistros.length - 1 ? '1px solid #f0ece6' : 'none',
                  boxShadow: isActive ? '0 2px 8px rgba(0,0,0,0.06)' : 'none',
                }}
              >
                {/* Rang + nom */}
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.6rem', marginBottom: '0.2rem' }}>
                  <span style={{ fontSize: '0.6rem', color: '#d4cec8', fontFamily: 'Georgia, serif', flexShrink: 0 }}>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <p style={{
                    fontFamily: 'Georgia, serif',
                    fontSize: '0.9rem',
                    color: isActive ? '#1a1a1a' : '#6b6460',
                    margin: 0, lineHeight: 1.3,
                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                    flex: 1, transition: 'color 0.15s',
                  }}>
                    {b.name}
                  </p>
                </div>

                {/* Meta */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '0.68rem', color: '#a09890' }}>
                    {b.arrondissement}e · {b.cuisine_type}
                  </span>
                  <span style={{ fontSize: '0.72rem', color: isActive ? '#c0392b' : '#d4cec8', letterSpacing: '0.02em', transition: 'color 0.15s' }}>
                    {stars(b.rating)}
                  </span>
                </div>

                {/* Détail étendu */}
                {isActive && (
                  <div style={{ marginTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                    {b.address && (
                      <p style={{ fontSize: '0.72rem', color: '#6b6460', margin: 0, lineHeight: 1.5 }}>
                        {b.address}
                      </p>
                    )}
                    {b.distance_m != null && (
                      <p style={{ fontSize: '0.7rem', color: '#2563eb', margin: 0 }}>
                        ◎ À {b.distance_m < 1000
                          ? `${Math.round(b.distance_m)} m`
                          : `${(b.distance_m / 1000).toFixed(1)} km`}
                      </p>
                    )}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '0.25rem' }}>
                      <span style={{ fontSize: '0.72rem', color: '#a09890', fontFamily: 'Georgia, serif' }}>
                        {priceLabel(b.price_range)}
                      </span>
                      <Link
                        href={`/bistros/${b.slug}`}
                        style={{ fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#c0392b' }}
                      >
                        Voir la fiche →
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* Légende arrondissements */}
        <div style={{ padding: '0.85rem 1.5rem', borderTop: '1px solid #e8e4df' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
            {Array.from({ length: 20 }, (_, i) => i + 1).map(n => (
              <div key={n} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: ARR_COLORS[n - 1] }} />
                <span style={{ fontSize: '0.55rem', color: '#c0b8b0' }}>{n}e</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
