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

// Sources for the Android app icon and splash (used by @capacitor/assets in CI).
const assets = (name) => new URL(`../assets/${name}`, import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')
const { mkdir } = await import('node:fs/promises')
await mkdir(assets(''), { recursive: true })
await sharp(svg).resize(1024, 1024).png().toFile(assets('icon-only.png'))
const emblem = await sharp(svg)
  .resize(1024, 1024)
  .extract({ left: 160, top: 160, width: 704, height: 704 })
  .png()
  .toBuffer()
const emblemNoBg = await sharp(Buffer.from(svg.toString().replace('<rect width="512" height="512" fill="#08090d"/>', '')))
  .resize(680, 680)
  .png()
  .toBuffer()
await sharp({ create: { width: 1024, height: 1024, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
  .composite([{ input: emblemNoBg, gravity: 'center' }])
  .png()
  .toFile(assets('icon-foreground.png'))
await sharp({ create: { width: 1024, height: 1024, channels: 4, background: '#08090d' } }).png().toFile(assets('icon-background.png'))
for (const name of ['splash.png', 'splash-dark.png']) {
  await sharp({ create: { width: 2732, height: 2732, channels: 4, background: '#08090d' } })
    .composite([{ input: await sharp(emblem).resize(600, 600).png().toBuffer(), gravity: 'center' }])
    .png()
    .toFile(assets(name))
}
console.log('android assets written')
