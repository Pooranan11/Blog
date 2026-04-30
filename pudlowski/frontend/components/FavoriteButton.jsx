'use client'
import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { addFavorite, removeFavorite } from '@/lib/api'

export default function FavoriteButton({ bistroId, initialFav = false }) {
  const { data: session } = useSession()
  const router = useRouter()
  const [isFav, setIsFav] = useState(initialFav)
  const [loading, setLoading] = useState(false)

  async function toggle() {
    if (!session) {
      router.push('/login')
      return
    }
    setLoading(true)
    try {
      if (isFav) {
        await removeFavorite(bistroId, session.accessToken)
        setIsFav(false)
      } else {
        await addFavorite(bistroId, session.accessToken)
        setIsFav(true)
      }
    } catch {
      // Optimistic update rollback silencieux
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      onClick={toggle}
      disabled={loading}
      aria-label={isFav ? 'Retirer des favoris' : 'Ajouter aux favoris'}
      style={{
        background: 'none',
        border: '1px solid #e0dbd3',
        padding: '0.5rem 1rem',
        cursor: 'pointer',
        fontSize: '1.2rem',
        color: isFav ? '#c0392b' : '#a09890',
        display: 'flex',
        alignItems: 'center',
        gap: '0.4rem',
        transition: 'color 0.2s',
      }}
    >
      {isFav ? '♥' : '♡'}
      <span style={{ fontSize: '0.8rem' }}>{isFav ? 'En favoris' : 'Ajouter'}</span>
    </button>
  )
}
