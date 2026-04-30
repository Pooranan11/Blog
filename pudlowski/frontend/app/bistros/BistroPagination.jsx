'use client'
import { useRouter, usePathname } from 'next/navigation'

export default function BistroPagination({ currentPage, totalPages, searchParams = {} }) {
  const router = useRouter()
  const pathname = usePathname()

  if (totalPages <= 1) return null

  function goTo(page) {
    const params = new URLSearchParams(searchParams)
    params.set('page', page)
    router.push(`${pathname}?${params.toString()}`)
  }

  const pages = []
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || Math.abs(i - currentPage) <= 2) {
      pages.push(i)
    } else if (pages[pages.length - 1] !== '…') {
      pages.push('…')
    }
  }

  return (
    <div className="pagination">
      <button onClick={() => goTo(currentPage - 1)} disabled={currentPage <= 1}>←</button>
      {pages.map((p, i) =>
        p === '…' ? (
          <span key={i} style={{ padding: '0.5rem', color: '#a09890' }}>…</span>
        ) : (
          <button
            key={p}
            onClick={() => goTo(p)}
            className={p === currentPage ? 'active' : ''}
          >
            {p}
          </button>
        )
      )}
      <button onClick={() => goTo(currentPage + 1)} disabled={currentPage >= totalPages}>→</button>
    </div>
  )
}
