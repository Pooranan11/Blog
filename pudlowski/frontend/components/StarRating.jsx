export default function StarRating({ rating, max = 5 }) {
  const stars = []
  for (let i = 1; i <= max; i++) {
    if (rating >= i) stars.push('★')
    else if (rating >= i - 0.5) stars.push('½')
    else stars.push('☆')
  }
  return (
    <span className="stars" aria-label={`Note : ${rating} sur ${max}`}>
      {stars.join('')} <span style={{ color: '#6b6460', fontSize: '0.8rem' }}>{rating}</span>
    </span>
  )
}
