'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function SearchBar({ initialValue = '', onSearch }) {
  const [query, setQuery] = useState(initialValue)
  const router = useRouter()

  function handleSubmit(e) {
    e.preventDefault()
    if (!query.trim()) return
    if (onSearch) {
      onSearch(query.trim())
    } else {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="search-wrap" role="search">
      <input
        type="search"
        placeholder="Bistrot, quartier, cuisine…"
        value={query}
        onChange={e => setQuery(e.target.value)}
        aria-label="Rechercher un bistrot"
      />
      <button type="submit">Chercher</button>
    </form>
  )
}
