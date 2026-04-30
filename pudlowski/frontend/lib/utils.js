export const ARR_COLORS = [
  '#8B4513','#2c3e50','#1a5276','#117a65','#7d6608',
  '#6e2f6e','#943126','#1f618d','#0e6655','#7e5109',
  '#512e5f','#154360','#0b5345','#6b2737','#4a235a',
  '#1b4f72','#1b4332','#4d1a1a','#0a3d62','#2d3436',
]

export function stars(rating) {
  if (!rating) return '—'
  let s = ''
  for (let i = 1; i <= 5; i++) {
    s += rating >= i ? '★' : rating >= i - 0.5 ? '½' : '☆'
  }
  return s
}

export function priceLabel(n) {
  return '€'.repeat(n || 1)
}
