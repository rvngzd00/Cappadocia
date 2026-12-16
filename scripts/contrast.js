import { chromium } from 'playwright'
import { writeFileSync } from 'node:fs'
// Sample the actual photo behind painted text by comparing renders with and without glyphs.
const browser = await chromium.launch()
const p = await browser.newPage({ reducedMotion: 'reduce' })
const sample = await browser.newPage()
const records = []
for (const [width, height] of [
  [320, 720],
  [390, 844],
  [768, 1024],
  [1024, 768],
  [1440, 900],
  [1920, 1080],
]) {
  await p.setViewportSize({ width, height })
  await p.goto('http://127.0.0.1:4186/en/')
  for (let i = 0; i < 3; i++) {
    await p
      .locator('.chapters button')
      .nth(i)
      .evaluate((b) => b.click())
    await p.locator('.backdrop img').evaluate((img) => img.decode())
    await p.evaluate(async () => {
      await document.fonts.ready
      window.scrollTo(0, 0)
    })
    const targets = await p.evaluate(() => {
      const results = []
      for (const selector of [
        'header .brand',
        'header .brand span',
        '.wide a',
        'header .language',
        'header .visit-link',
        '.address',
        '.hero h1',
        '.hero em',
        '.invitation p',
        '.invitation .btn',
        '.chapter-name',
        '.discover span',
      ]) {
        for (const node of document.querySelectorAll(selector)) {
          const style = getComputedStyle(node)
          for (const child of node.childNodes)
            if (child.nodeType === 3 && child.textContent.trim()) {
              const range = document.createRange()
              range.selectNode(child)
              for (const rect of range.getClientRects())
                if (rect.width)
                  results.push({
                    selector,
                    rect: rect.toJSON(),
                    color: style.color.match(/\d+/g).map(Number),
                    threshold: parseFloat(style.fontSize) >= 24 ? 3 : 4.5,
                  })
            }
        }
      }
      return results
    })
    const before = await p.screenshot()
    const style = await p.addStyleTag({
      content: 'header *, .hero * {-webkit-text-fill-color:transparent!important}',
    })
    const after = await p.screenshot()
    await style.evaluate((el) => el.remove())
    const readings = await sample.evaluate(
      async ({ targets, images }) => {
        const [normal, plain] = await Promise.all(
          images.map(async (data) => {
            const im = new Image()
            im.src = 'data:image/png;base64,' + data
            await im.decode()
            const canvas = document.createElement('canvas')
            canvas.width = im.width
            canvas.height = im.height
            const ctx = canvas.getContext('2d', { willReadFrequently: true })
            ctx.drawImage(im, 0, 0)
            return ctx
          }),
        )
        function luminance(rgb) {
          return rgb.reduce((sum, c, i) => {
            const v = c / 255
            return (
              sum +
              [0.2126, 0.7152, 0.0722][i] * (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
            )
          }, 0)
        }
        return targets
          .map(({ selector, rect, color, threshold }) => {
            const get = (ctx) => ctx.getImageData(rect.x, rect.y, rect.width, rect.height).data
            const fg = luminance(color)
            const a = get(normal),
              b = get(plain)
            let ratio = Infinity
            for (let i = 0; i < a.length; i += 4) {
              if (
                Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) <
                90
              )
                continue
              const bg = luminance(b.slice(i, i + 3))
              ratio = Math.min(ratio, (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05))
            }
            return { selector, threshold, ratio: Math.round(ratio * 100) / 100 }
          })
          .filter((r) => Number.isFinite(r.ratio))
      },
      { targets, images: [before.toString('base64'), after.toString('base64')] },
    )
    records.push({ width, chapter: i + 1, readings })
    for (const r of readings) if (r.ratio < r.threshold) console.log(width, i + 1, r)
  }
}
writeFileSync('reports/contrast.json', JSON.stringify(records, null, 2))
await browser.close()
