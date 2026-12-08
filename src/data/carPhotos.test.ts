import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import models from './models.json'
import { CAR_PHOTOS, carPhoto } from './carPhotos'

// Public-dir photos are not part of the module graph, but Vite's
// import.meta.glob lists them by path, which is enough to prove each
// mapped file exists. Byte size and content are checked below by reading
// the files directly (this test runs in the node environment).
const photoFiles = import.meta.glob('../../public/cars/*.jpg', { eager: true })

describe('car photos', () => {
  it('covers every model in the catalogue', () => {
    const ids = models.map((m) => m.id)
    expect(ids.length).toBe(35)
    for (const id of ids) {
      expect(CAR_PHOTOS[id], `missing photo entry for ${id}`).toBeDefined()
    }
  })

  it('has no photo entry for a model that does not exist', () => {
    const ids = new Set(models.map((m) => m.id))
    for (const id of Object.keys(CAR_PHOTOS)) {
      expect(ids.has(id), `photo entry for unknown model ${id}`).toBe(true)
    }
  })

  it('every photo resolves to a real file under public/cars/', () => {
    const present = new Set(Object.keys(photoFiles).map((p) => p.split('/').pop()))
    for (const [id, photo] of Object.entries(CAR_PHOTOS)) {
      expect(present.has(photo.file), `missing file for ${id}: ${photo.file}`).toBe(true)
    }
  })

  it('every photo records its source, author, and licence', () => {
    for (const [id, photo] of Object.entries(CAR_PHOTOS)) {
      expect(photo.source.startsWith('https://commons.wikimedia.org/wiki/File:'), `bad source for ${id}`).toBe(true)
      expect(photo.author.length).toBeGreaterThan(0)
      expect(['CC BY 4.0', 'CC BY-SA 4.0', 'CC0']).toContain(photo.licence)
    }
  })

  it('every photo file is a bare basename with no path, traversal, or scheme', () => {
    for (const [id, photo] of Object.entries(CAR_PHOTOS)) {
      expect(/^[a-z0-9-]+\.jpg$/.test(photo.file), `bad file name for ${id}: ${photo.file}`).toBe(true)
    }
    expect(carPhoto('byd-atto3-6048')?.file).toBe('byd-atto3-6048.jpg')
  })

  it('every shipped file matches its recorded byte size and SHA-256', () => {
    // A valid-but-wrong JPEG (swapped trim, wrong model) renders silently,
    // so the map records the exact bytes; a swap or recompression fails here.
    for (const [id, photo] of Object.entries(CAR_PHOTOS)) {
      const bytes = readFileSync(new URL(`../../public/cars/${photo.file}`, import.meta.url))
      expect(bytes.byteLength, `size mismatch for ${id}`).toBe(photo.bytes)
      expect(createHash('sha256').update(bytes).digest('hex'), `hash mismatch for ${id}`).toBe(photo.sha256)
    }
  })
})
