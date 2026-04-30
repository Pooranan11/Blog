'use client'
import { useState } from 'react'
import dynamic from 'next/dynamic'
import BistroCard from '@/components/BistroCard'
import { getNearby } from '@/lib/api'

const MapView = dynamic(() => import('@/components/MapView'), { ssr: false })

export default function NearbySection() {
  const [bistros, setBistros] = useState([])
  const [center, setCenter] = useState([48.8566, 2.3522])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [located, setLocated] = useState(false)

  async function locate() {
    if (!navigator.geolocation) {
      setError('Géolocalisation non supportée par votre navigateur.')
      return
    }
    setLoading(true)
    setError(null)
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        setCenter([coords.latitude, coords.longitude])
        try {
          const data = await getNearby(coords.latitude, coords.longitude, 1.0)
          setBistros(data)
          setLocated(true)
        } catch {
          setError('Impossible de charger les adresses proches.')
        } finally {
          setLoading(false)
        }
      },
      () => {
        setError('Accès à la localisation refusé.')
        setLoading(false)
      }
    )
  }

  return (
    <section className="section">
      <div className="container">
        <p className="section-sub">Géolocalisation</p>
        <h2 className="section-title">Autour de vous</h2>
        {!located && (
          <button
            onClick={locate}
            disabled={loading}
            className="btn-primary"
            style={{ width: 'auto', padding: '0.65rem 1.5rem', marginBottom: '2rem' }}
          >
            {loading ? 'Localisation…' : 'Me localiser'}
          </button>
        )}
        {error && <p style={{ color: '#c0392b', marginBottom: '1rem' }}>{error}</p>}
        {located && (
          <>
            <div style={{ height: '300px', marginBottom: '2rem', border: '1px solid #e0dbd3' }}>
              <MapView bistros={bistros} center={center} zoom={15} />
            </div>
            <div className="bistro-grid">
              {bistros.slice(0, 4).map(b => <BistroCard key={b.id} {...b} />)}
            </div>
          </>
        )}
      </div>
    </section>
  )
}
