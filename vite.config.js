import { plateSources, tableSizes } from './src/plates.js'
import { defineConfig } from 'vite'
import { createHash } from 'node:crypto'
import manifest from './Cappadocia_Premium_Website_Package_V1/06_assets/asset_manifest.json' with { type: 'json' }
import react from '@vitejs/plugin-react'
import { media } from './scripts/media.js'
const headers = { 'X-Robots-Tag': 'noindex, nofollow, noarchive', 'X-Frame-Options': 'DENY' }
const authorized = media()
const references = Object.fromEntries(
  manifest.assets.filter((a) => a.sourceId === 'S01').map((a) => [a.id, a.sourceUrl]),
)
// Let the browser discover the home photograph before the React bundle is evaluated.
// Hash the generated script so that CSP still rejects arbitrary inline JavaScript.
const earlyPhoto = {
  name: 'home-preload',
  apply: 'build',
  transformIndexHtml(html) {
    if (authorized['grill-plate']) return html
    const url = references['grill-plate']
    const candidates = [500, 750, 1000, 1500]
      .map((w) => url + '?format=' + w + 'w ' + w + 'w')
      .join(', ')
    const code = `{
      const path=location.pathname.replace(/[/]$/,'')||'/'
      function preload(srcset,sizes) {
        const link=document.createElement('link')
        link.rel='preload'
        link.as='image'
        link.imageSrcset=srcset
        link.imageSizes=sizes
        link.fetchPriority='high'
        document.head.append(link)
      }
      if(['/','/en','/lv','/tr','/ru'].includes(path))preload(${JSON.stringify(candidates)},'100vw')
      if(path.endsWith('/table')){
        try {
          if(!localStorage.getItem('cappadocia.table'))preload(${JSON.stringify(plateSources('humus'))},'${tableSizes}')
        } catch {}
      }
    }`
    const hash = createHash('sha256').update(code).digest('base64')
    return html
      .replace("default-src 'self';", "default-src 'self'; script-src 'self' 'sha256-" + hash + "';")
      .replace('<title>', '<script>' + code + '</script><title>')
  },
}
const files = Object.values(authorized).flatMap((a) => [a.src, ...a.variants])
const photos = {
  name: 'approved-photos',
  resolveId(id) {
    if (id === 'virtual:approved-photos') return '\0' + id
  },
  load(id) {
    if (id === '\0virtual:approved-photos') {
      const imports = files.map(
        (file, i) => 'import photo' + i + ' from ' + JSON.stringify(file + '?url'),
      )
      const entries = files.map((file, i) => JSON.stringify(file) + ': photo' + i)
      return [...imports, 'export default {' + entries.join(',') + '}'].join('\n')
    }
  },
}
export default defineConfig({
  plugins: [react(), photos, earlyPhoto],
  server: { headers },
  preview: { headers },
  define: { __REFERENCES__: JSON.stringify(references), __MEDIA__: JSON.stringify(authorized) },
})
