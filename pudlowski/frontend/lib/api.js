const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

async function apiFetch(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers },
  })
  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: res.statusText }))
    throw Object.assign(new Error(error.detail || 'Erreur API'), { status: res.status })
  }
  return res.json()
}

export async function getBistros(params = {}) {
  const qs = new URLSearchParams(
    Object.fromEntries(Object.entries(params).filter(([, v]) => v != null))
  ).toString()
  return apiFetch(`/api/bistros${qs ? `?${qs}` : ''}`)
}

export async function getFeaturedBistros() {
  return apiFetch('/api/bistros/featured')
}

export async function getBistro(slug) {
  return apiFetch(`/api/bistros/${slug}`)
}

export async function getAllSlugs() {
  return apiFetch('/api/bistros/all-slugs')
}

export async function searchBistros(q, params = {}) {
  const qs = new URLSearchParams({ q, ...params }).toString()
  return apiFetch(`/api/search?${qs}`)
}

export async function getNearby(lat, lng, radius_km = 1.0) {
  return apiFetch(`/api/nearby?lat=${lat}&lng=${lng}&radius_km=${radius_km}`)
}

export async function getFavorites(token) {
  return apiFetch('/api/favorites', { headers: { Authorization: `Bearer ${token}` } })
}

export async function addFavorite(bistroId, token) {
  return apiFetch(`/api/favorites/${bistroId}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  })
}

export async function removeFavorite(bistroId, token) {
  return apiFetch(`/api/favorites/${bistroId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  })
}
