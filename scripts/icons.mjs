// Renders the PNG app icons from public/icon.svg. Run: npm run icons
import sharp from 'sharp'
import { readFile } from 'node:fs/promises'

const svg = await readFile(new URL('../public/icon.svg', import.meta.url))
const out = (name) => new URL(`../public/${name}`, import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')

for (const size of [192, 512]) {
  await sharp(svg).resize(size, size).png().toFile(out(`icon-${size}.png`))
}
// Maskable: keep the emblem inside the 80% safe zone.
const inner = await sharp(svg).resize(400, 400).png().toBuffer()
await sharp({ create: { width: 512, height: 512, channels: 4, background: '#08090d' } })
  .composite([{ input: inner, gravity: 'center' }])
  .png()
  .toFile(out('icon-maskable-512.png'))
await sharp(svg).resize(180, 180).png().toFile(out('apple-touch-icon.png'))
await sharp(svg).resize(64, 64).png().toFile(out('favicon.png'))
console.log('icons written')
