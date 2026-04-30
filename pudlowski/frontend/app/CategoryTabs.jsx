'use client'
import { useState } from 'react'
import Link from 'next/link'

export default function CategoryTabs({ categories }) {
  const [active, setActive] = useState(null)

  return (
    <div style={{
      display: 'flex',
      gap: '0',
      overflowX: 'auto',
      scrollbarWidth: 'none',
    }}>
      {categories.map(cat => (
        <button
          key={cat.slug}
          onClick={() => setActive(cat.slug === active ? null : cat.slug)}
          style={{
            background: 'none',
            border: 'none',
            borderBottom: cat.slug === active ? '2px solid #c0392b' : '2px solid transparent',
            color: cat.slug === active ? '#fafaf8' : '#6b6460',
            padding: '1rem 1.25rem',
            fontSize: '0.78rem',
            textTransform: 'uppercase',
            letterSpacing: '0.1em',
            cursor: 'pointer',
            whiteSpace: 'nowrap',
            transition: 'color 0.15s, border-color 0.15s',
          }}
        >
          {cat.label}
        </button>
      ))}
    </div>
  )
}
