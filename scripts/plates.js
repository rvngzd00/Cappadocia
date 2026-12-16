import { plateWidths } from '../src/plates.js'
import { chromium } from 'playwright'
import { resolve } from 'node:path'
import { writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { dishes } from '../src/model.js'
const browser = await chromium.launch()
const p = await browser.newPage()
for (let i = 0; i < 3; i++) {
  await p.goto(pathToFileURL(resolve('design/feast/' + i + '.png')).href)
  for (const [suffix, width] of Object.entries(plateWidths)) {
    const tiles = await p.evaluate(async (width) => {
      const img = document.images[0]
      await img.decode()
      const size = img.naturalWidth / 3
      return Array.from({ length: 9 }, (_, j) => {
        const canvas = document.createElement('canvas')
        canvas.width = canvas.height = width
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, (j % 3) * size, Math.floor(j / 3) * size, size, size, 0, 0, width, width)
        return canvas.toDataURL('image/webp', width === 360 ? 0.88 : 0.81).split(',')[1]
      })
    }, width)
    tiles.forEach((v, j) =>
      writeFileSync('public/feast/' + dishes[i * 9 + j].id + suffix + '.webp', Buffer.from(v, 'base64')),
    )
  }
}
await browser.close()
