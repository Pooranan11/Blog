import './globals.css'
import Link from 'next/link'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import SessionProvider from './SessionProvider'

export const metadata = {
  title: 'Pudlowski — Guide Gastronomique Paris',
  description: 'Le guide gastronomique de référence à Paris. Bistrots, brasseries et tables d\'exception sélectionnés par Gilles Pudlowski.',
  metadataBase: new URL('https://pudlowski.com'),
}

export default async function RootLayout({ children }) {
  const session = await getServerSession(authOptions)

  return (
    <html lang="fr">
      <head>
        <link rel="icon" href="/favicon.ico" />
        <link
          rel="stylesheet"
          href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
          crossOrigin=""
        />
      </head>
      <body>
        <SessionProvider session={session}>
          <nav className="nav">
            <Link href="/" className="nav-logo">PUDLOWSKI</Link>
            <ul className="nav-links">
              <li><Link href="/articles">Blog</Link></li>
              <li><Link href="/bistros">Guide</Link></li>
              <li><Link href="/carte">Carte</Link></li>
              <li><Link href="/search">Recherche</Link></li>
              {session ? (
                <>
                  <li><Link href="/favoris">Favoris</Link></li>
                  <li><Link href="/api/auth/signout">Déconnexion</Link></li>
                </>
              ) : (
                <li><Link href="/login">Connexion</Link></li>
              )}
            </ul>
          </nav>
          <main>{children}</main>
          <footer className="footer">
            <p>© {new Date().getFullYear()} Gilles Pudlowski — Guide Gastronomique Paris</p>
          </footer>
        </SessionProvider>
      </body>
    </html>
  )
}
