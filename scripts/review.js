import { chromium } from 'playwright'
const b = await chromium.launch()
const p = await b.newPage()
p.on('pageerror', console.log)
p.on('console', (m) => {
  if (m.type() === 'error') console.log(m.text().slice(0, 200))
})
for (const x of process.argv.slice(2)) {
  const [width, route] = x.split('-')
  await p.setViewportSize({ width: +width, height: +width < 500 ? 844 : 900 })
  await p.goto('http://127.0.0.1:5186/' + route, { waitUntil: 'networkidle' })
  console.log(
    route,
    await p.locator('h1').innerText({ timeout: 1500 }),
    await p.locator('img').evaluateAll((imgs) => imgs.map((e) => e.naturalWidth)),
  )
  await p.screenshot({ path: '/tmp/' + x.replace('/', '') + '.png' })
}
await b.close()
