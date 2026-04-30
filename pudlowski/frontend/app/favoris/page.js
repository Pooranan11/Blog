export const metadata = { title: 'Mes favoris — Pudlowski' }

export default function FavorisPage() {
  return (
    <section className="section">
      <div className="container">
        <p className="section-sub">Espace personnel</p>
        <h1 className="section-title">Mes favoris</h1>

        <div style={{ textAlign: 'center', padding: '5rem 2rem', color: '#a09890' }}>
          <p style={{ fontSize: '2.5rem', marginBottom: '1.25rem' }}>♡</p>
          <p style={{ fontFamily: 'Georgia, serif', fontSize: '1.1rem', color: '#6b6460', marginBottom: '0.75rem' }}>
            Fonctionnalité disponible prochainement
          </p>
          <p style={{ fontSize: '0.85rem', lineHeight: 1.7, maxWidth: '400px', margin: '0 auto 2rem' }}>
            La sauvegarde des adresses sera disponible dès l'ouverture des comptes utilisateurs.
            En attendant, parcourez le{' '}
            <a href="/bistros" style={{ color: '#c0392b' }}>guide complet</a>.
          </p>
        </div>
      </div>
    </section>
  )
}
