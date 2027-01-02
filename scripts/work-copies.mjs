#!/usr/bin/env node
/**
 * Makes smaller webp copies of the case study images, which are up to 8 MB each. The
 * site loads the copy that fits the screen; the originals in public/work are untouched.
 *
 *   public/ui/work/<project>/<file>-<width>.webp
 *   src/v7/copies.json   the widths made for each image
 *
 * Run `npm run copies` after adding, replacing or removing a case study image and commit
 * the result. An image with no copies still works: the page loads the original.
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const WORK = path.join(root, 'public/work')
const OUT = path.join(root, 'public/ui/work')
const WIDTHS = [1400, 2400, 3600] // a phone, a laptop, and the widest an image gets on a high-density screen
const WORTH = 100 * 1024 // smaller files are left alone

sharp.concurrency(1) // several images at a time is quicker than several threads on one

const copies = {}
let before = 0, after = 0
fs.rmSync(OUT, { recursive: true, force: true })
const jobs = []
for (const slug of JSON.parse(fs.readFileSync(path.join(WORK, 'projects.json'), 'utf8'))) {
  const dir = path.join(WORK, slug, 'assets')
  const images = JSON.parse(fs.readFileSync(path.join(WORK, slug, 'assets.json'), 'utf8')).filter(f => /^\d\d_.*\.(jpe?g|png|webp)$/i.test(f)).sort()
  for (const file of images) {
    copies[`/work/${slug}/assets/${file}`] = [] // keeps the order
    jobs.push({ slug, file, from: path.join(dir, file) })
  }
}

async function copy({ slug, file, from }) {
  const size = fs.statSync(from).size
  if (size < WORTH) return
  const { width } = await sharp(from).metadata()
  // The last is the image at its own size, or the largest width if it is bigger than that. One close to it is not worth having.
  const top = Math.min(width, WIDTHS.at(-1))
  for (const w of [...WIDTHS.filter(w => w < top * 0.85), top]) {
    // The colour profile is kept, so colours do not shift.
    const webp = await sharp(from).resize({ width: w }).keepIccProfile().webp({ quality: 88, smartSubsample: true }).toBuffer()
    if (webp.length > size * 0.9) continue
    fs.mkdirSync(path.join(OUT, slug), { recursive: true })
    fs.writeFileSync(path.join(OUT, slug, `${file}-${w}.webp`), webp)
    copies[`/work/${slug}/assets/${file}`].push(w)
    after += webp.length
  }
  before += size
}
await Promise.all(Array.from({ length: os.availableParallelism() }, async () => {
  for (let job = jobs.shift(); job; job = jobs.shift()) await copy(job)
}))
const lines = Object.entries(copies).filter(([, v]) => v.length).map(([k, v]) => `  ${JSON.stringify(k)}: [${v}]`)
fs.writeFileSync(path.join(root, 'src/v7/copies.json'), `{\n${lines.join(',\n')}\n}\n`)
console.log(`work-copies: ${lines.length} images, ${(before / 1e6).toFixed(1)} MB of originals, ${(after / 1e6).toFixed(1)} MB of copies`)
