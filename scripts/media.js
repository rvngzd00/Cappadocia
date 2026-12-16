import { readFileSync, existsSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join } from 'node:path'
import { strict as assert } from 'node:assert'
const root = 'Cappadocia_Premium_Website_Package_V1'
export function media() {
  const manifest = JSON.parse(readFileSync(join(root, '06_assets/asset_manifest.json'), 'utf8'))
  const out = {}
  for (const a of manifest.assets) {
    if (!['USER_CONFIRMED_PRIVATE_PERMISSION', 'USER_CONFIRMED_PUBLIC_PERMISSION'].includes(a.rights))
      continue
    assert.equal(a.downloadStatus, 'DOWNLOADED')
    assert.equal(
      createHash('sha256')
        .update(readFileSync(join(root, a.originalPath)))
        .digest('hex'),
      a.sha256,
    )
    if (a.category === 'references') continue
    const assetPath = (path) => {
      assert(/^06_assets\/(interior|food)\/[\w-]+\.webp$/.test(path))
      const file = join(root, path)
      assert(existsSync(file) && readFileSync(file).toString('ascii', 8, 12) === 'WEBP', file)
      return '/' + file
    }
    const [w, h] = a.originalResolution
    assert(w > 0 && h > 0)
    const width = Math.round(w * Math.min(1, 1920 / Math.max(w, h)))
    out[a.id] = { width, src: assetPath(a.optimizedPath), variants: a.variants.map(assetPath) }
  }
  return out
}
