import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import { getFavorites } from '@/lib/api'
import BistroCard from '@/components/BistroCard'

export const metadata = { title: 'Mes favoris — Pudlowski' }

export default async function FavorisPage() {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login')

  let bistros = []
  try {
    bistros = await getFavorites(session.accessToken)
  } catch {
    // API indisponible
  }

  return (
    <section className="section">
      <div className="container">
        <p className="section-sub">Espace personnel</p>
        <h1 className="section-title">Mes favoris</h1>
        <p style={{ color: '#6b6460', fontSize: '0.85rem', marginBottom: '2rem' }}>
          {bistros.length} adresse{bistros.length > 1 ? 's' : ''} sauvegardée{bistros.length > 1 ? 's' : ''}
        </p>

        {bistros.length > 0 ? (
          <div className="bistro-grid">
            {bistros.map(b => <BistroCard key={b.id} {...b} />)}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '4rem 2rem', color: '#a09890' }}>
            <p style={{ fontSize: '2rem', marginBottom: '1rem' }}>♡</p>
            <p>Vous n'avez pas encore de favoris.</p>
            <p style={{ marginTop: '0.5rem', fontSize: '0.85rem' }}>
              Parcourez le <a href="/bistros" style={{ color: '#c0392b' }}>guide</a> et cliquez sur ♡ pour sauvegarder vos adresses.
            </p>
          </div>
        )}
      </div>
    </section>
  )
}
