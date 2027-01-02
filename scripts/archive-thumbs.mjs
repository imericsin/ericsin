#!/usr/bin/env node
/**
 * Makes a small webp in public/archives/thumbs for each archive image. The
 * grid shows pieces up to 580px wide, so it loads these; the originals (up to
 * 5MB each) only load when an image is opened.
 *
 * Run `npm run thumbs` after adding, replacing or removing an archive image
 * and commit the result. An image with no thumb still works: the manifest
 * falls back to the original.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../public/archives')
const OUT = path.join(DIR, 'thumbs')
const WIDTH = 1200 // twice the widest piece, for high-density screens

fs.mkdirSync(OUT, { recursive: true })
const images = fs.readdirSync(DIR).filter(f => /\.(jpe?g|png|webp)$/i.test(f) && !f.startsWith('.'))
let made = 0
for (const file of images) {
  const src = path.join(DIR, file)
  const out = path.join(OUT, `${file}.webp`)
  const thumb = await sharp(src).rotate().resize({ width: WIDTH, withoutEnlargement: true }).webp({ quality: 82 }).toBuffer()
  if (thumb.length >= fs.statSync(src).size) { fs.rmSync(out, { force: true }); continue }
  if (fs.existsSync(out) && fs.readFileSync(out).equals(thumb)) continue
  fs.writeFileSync(out, thumb)
  made++
}
for (const f of fs.readdirSync(OUT)) {
  if (f.endsWith('.webp') && !images.includes(f.slice(0, -5))) fs.rmSync(path.join(OUT, f))
}
console.log(`archive-thumbs: ${made} written, ${images.length} images`)
