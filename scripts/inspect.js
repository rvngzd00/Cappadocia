import { chromium } from 'playwright'
const b = await chromium.launch()
const p = await b.newPage()
for (const [width, height, route] of [
  [1440, 900, 'en/'],
  [1024, 768, 'ru/'],
  [768, 1024, 'tr/'],
  [390, 844, 'ru/'],
  [390, 844, 'lv/menu'],
  [1440, 900, 'en/table'],
  [320, 720, 'lv/reservation'],
]) {
  await p.setViewportSize({ width, height })
  await p.goto('http://127.0.0.1:5186/' + route)
  await p.waitForSelector('h1')
  await p.evaluate(() => document.fonts.ready)
  await p.screenshot({ path: 'reports/screenshots/check-' + route.replace('/', '') + width + '.png' })
}
await b.close()
