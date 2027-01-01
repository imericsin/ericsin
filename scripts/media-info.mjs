/**
 * Writes what the v7 site needs to know about media before it has loaded:
 *
 *   src/v7/media.json      [width, height] of every case study asset and archive
 *                          video, so pages hold their shape while media arrives
 *   public/ui/posters/     a small still for each case study hero and each video
 *                          thumbnail, shown until the real thing has a frame. For a
 *                          hero that is an image, also a 2800px copy (-hero-full),
 *                          which is a tenth of some of the originals
 *   src/v7/tiny.json       each hero at 24px, as data, to grow a card into when even
 *                          its still has not arrived
 *
 * Run it after adding or replacing case study assets or archive videos:
 *   npm run media
 *
 * Needs ffmpeg on the machine, so it is not part of the build. The output is
 * committed. Anything missing from it still works, it just loads in plainly.
 */
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const work = path.join(root, 'public/work')
const archives = path.join(root, 'public/archives')
const posters = path.join(root, 'public/ui/posters')
const MEDIA = /\.(jpe?g|png|webp|gif|mp4|webm|mov)$/i
const VIDEO = /\.(mp4|webm|mov)$/i

function size(file) {
  const out = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', file])
  return out.toString().trim().split('\n')[0].split(',').slice(0, 2).map(Number)
}

function still(from, name, width, quality = 72) {
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', from, '-frames:v', '1', '-vf', `scale='min(${width},iw)':-2`, '-quality', String(quality), path.join(posters, name)])
}
const tiny = {}

const media = {}
fs.rmSync(posters, { recursive: true, force: true })
fs.mkdirSync(posters, { recursive: true })

for (const slug of fs.readdirSync(work).sort()) {
  const dir = path.join(work, slug, 'assets')
  if (!fs.existsSync(dir)) continue
  const files = fs.readdirSync(dir).filter(f => MEDIA.test(f)).sort()
  for (const f of files) media[`/work/${slug}/assets/${f}`] = size(path.join(dir, f))
  const hero = files.find(f => /^01_/.test(f))
  if (hero) {
    still(path.join(dir, hero), `${slug}-hero.webp`, 1200)
    if (!VIDEO.test(hero)) still(path.join(dir, hero), `${slug}-hero-full.webp`, 2800, 88)
    const bytes = execFileSync('ffmpeg', ['-v', 'error', '-i', path.join(dir, hero), '-frames:v', '1', '-vf', 'scale=24:-2', '-c:v', 'libwebp', '-quality', '50', '-f', 'webp', '-'])
    tiny[slug] = `data:image/webp;base64,${bytes.toString('base64')}`
  }
  if (files.includes('thumbnail.mp4')) still(path.join(dir, 'thumbnail.mp4'), `${slug}-thumb.webp`, 1000)
}
for (const f of fs.readdirSync(archives).filter(f => VIDEO.test(f)).sort()) {
  media[`/archives/${f}`] = size(path.join(archives, f))
}

const lines = Object.entries(media).map(([k, v]) => `  ${JSON.stringify(k)}: [${v}]`)
fs.writeFileSync(path.join(root, 'src/v7/media.json'), `{\n${lines.join(',\n')}\n}\n`)
fs.writeFileSync(path.join(root, 'src/v7/tiny.json'), `${JSON.stringify(tiny, null, 2)}\n`)
console.log(`media-info: ${lines.length} files, ${fs.readdirSync(posters).length} stills`)
