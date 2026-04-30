import { getAllSlugs } from '@/lib/api'

export default async function sitemap() {
  let bistroUrls = []
  try {
    const bistros = await getAllSlugs()
    bistroUrls = bistros.map(({ slug, updated_at }) => ({
      url: `https://pudlowski.com/bistros/${slug}`,
      lastModified: updated_at,
      priority: 0.8,
    }))
  } catch {
    // API indisponible au build
  }

  return [
    { url: 'https://pudlowski.com', priority: 1.0, lastModified: new Date() },
    { url: 'https://pudlowski.com/bistros', priority: 0.9, lastModified: new Date() },
    { url: 'https://pudlowski.com/carte', priority: 0.7, lastModified: new Date() },
    ...bistroUrls,
  ]
}
