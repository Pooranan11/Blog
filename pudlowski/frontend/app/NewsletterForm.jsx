'use client'
import { useState } from 'react'

export default function NewsletterForm() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)

  function handleSubmit(e) {
    e.preventDefault()
    if (!email.trim()) return
    setSent(true)
  }

  if (sent) return (
    <p style={{ fontSize: '0.8rem', color: '#a09890', fontStyle: 'italic' }}>
      Merci ! Vous recevrez bientôt notre lettre.
    </p>
  )

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
      <input
        type="email"
        placeholder="Votre adresse email"
        value={email}
        onChange={e => setEmail(e.target.value)}
        required
        style={{
          background: '#1a1a1a',
          border: '1px solid #2c2c2c',
          color: '#fafaf8',
          padding: '0.6rem 0.75rem',
          fontSize: '0.82rem',
          outline: 'none',
          width: '100%',
        }}
      />
      <button type="submit" style={{
        background: '#c0392b',
        border: 'none',
        color: '#fff',
        padding: '0.6rem',
        fontSize: '0.75rem',
        textTransform: 'uppercase',
        letterSpacing: '0.1em',
        cursor: 'pointer',
      }}>
        S'inscrire
      </button>
    </form>
  )
}
