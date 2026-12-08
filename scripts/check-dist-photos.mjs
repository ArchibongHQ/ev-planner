// Checks the built site ships exactly the photos the map promises.
// Run after `npm run build`: `npm run check:photos`.
// The test suite proves the files exist in source; this proves Vite copied
// them into dist/cars/ — a publicDir/publish-dir change that dropped them
// would otherwise pass every test and ship a photo-less site masked only
// by the BrandTile fallback.
import { readdirSync, readFileSync } from 'node:fs'

const ts = readFileSync(new URL('../src/data/carPhotos.ts', import.meta.url), 'utf8')
const mapped = [...ts.matchAll(/file: '([\w.-]+\.jpg)'/g)].map((m) => m[1])
if (mapped.length !== 35) {
  console.error(`expected 35 mapped photos, found ${mapped.length}`)
  process.exit(1)
}

const distDir = new URL('../dist/cars/', import.meta.url)
let shipped
try {
  shipped = readdirSync(distDir)
} catch {
  console.error('dist/cars/ not found — run `npm run build` first')
  process.exit(1)
}

const missing = mapped.filter((f) => !shipped.includes(f))
const extra = shipped.filter((f) => !mapped.includes(f))
if (missing.length > 0 || extra.length > 0) {
  if (missing.length > 0) console.error(`missing from dist/cars/: ${missing.join(', ')}`)
  if (extra.length > 0) console.error(`unmapped files in dist/cars/: ${extra.join(', ')}`)
  process.exit(1)
}
console.log(`dist/cars/: ${shipped.length} files, exactly the mapped set`)
