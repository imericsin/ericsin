// Generates robots.txt and sitemap.xml from the live work index so new case
// studies appear automatically. Runs as part of `npm run build`.
import { readFileSync, writeFileSync } from 'node:fs'

const ORIGIN = 'https://ericsin.com'
// API routes shouldn't be indexed.
const DISALLOW = ['/api/']
const STATIC = [
  { path: '/', priority: '1.0', changefreq: 'weekly' },
  { path: '/work', priority: '0.9', changefreq: 'weekly' },
  { path: '/archives', priority: '0.6', changefreq: 'monthly' },
]

const slugs = JSON.parse(readFileSync('public/work/projects.json', 'utf8'))

/** Newest case-study date, used as the sitemap's lastmod. */
function lastmodFor(slug) {
  try {
    const md = readFileSync(`public/work/${slug}/layout.md`, 'utf8')
    const m = /^date:\s*(\d{4})-(\d{2})/m.exec(md)
    return m ? `${m[1]}-${m[2]}-01` : null
  } catch { return null }
}

const urls = [
  // No lastmod: nothing records when these really changed, and today's date would be wrong.
  ...STATIC.map(s => ({ loc: `${ORIGIN}${s.path}`, ...s })),
  ...slugs.map(slug => ({
    loc: `${ORIGIN}/work/${encodeURIComponent(slug)}`,
    lastmod: lastmodFor(slug),
    priority: '0.7',
    changefreq: 'yearly',
  })),
]

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url>
    <loc>${u.loc}</loc>${u.lastmod ? `
    <lastmod>${u.lastmod}</lastmod>` : ''}
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`).join('\n')}
</urlset>
`

const robots = `User-agent: *
Allow: /
${DISALLOW.map(p => `Disallow: ${p}`).join('\n')}

Sitemap: ${ORIGIN}/sitemap.xml
`

writeFileSync('public/sitemap.xml', sitemap)
writeFileSync('public/robots.txt', robots)
console.log(`generate-seo: ${urls.length} urls (${slugs.length} case studies)`)
