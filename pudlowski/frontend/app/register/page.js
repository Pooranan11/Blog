'use client'
import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function RegisterPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleRegister() {
    setError('')
    setLoading(true)
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, username, password }),
      })
      if (!res.ok) {
        const data = await res.json()
        const detail = data.detail
        if (Array.isArray(detail)) {
          setError(detail.map(e => e.msg).join(', '))
        } else {
          setError(detail || 'Erreur lors de la création du compte.')
        }
        setLoading(false)
        return
      }
      await signIn('credentials', { email, password, redirect: false })
      router.push('/favoris')
    } catch {
      setError('Impossible de créer le compte.')
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1 className="auth-title">Créer un compte</h1>
        <div className="form-field">
          <label>Email</label>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" />
        </div>
        <div className="form-field">
          <label>Nom d'utilisateur (optionnel)</label>
          <input type="text" value={username} onChange={e => setUsername(e.target.value)} autoComplete="username" />
        </div>
        <div className="form-field">
          <label>Mot de passe</label>
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete="new-password" />
        </div>
        {error && <p className="form-error">{error}</p>}
        <button className="btn-primary" onClick={handleRegister} disabled={loading}>
          {loading ? 'Création…' : 'Créer mon compte'}
        </button>
        <p className="form-link mt-2">
          Déjà un compte ? <Link href="/login">Se connecter</Link>
        </p>
      </div>
    </div>
  )
}
