import { chromium } from 'playwright'
import lighthouse from 'lighthouse'
import { launch } from 'chrome-launcher'
import { writeFileSync, mkdirSync } from 'node:fs'
import { cpus, release } from 'node:os'
import desktop from 'lighthouse/core/config/desktop-config.js'
const out = 'reports/lab'
mkdirSync(out, { recursive: true })
const scores = []
console.log(process.platform, release(), cpus()[0].model, process.version)
for (const route of ['lv/', 'en/table']) {
  for (const form of ['mobile', 'desktop']) {
    for (let run = 1; run <= 3; run++) {
      const chrome = await launch({
        chromePath: chromium.executablePath(),
        chromeFlags: [
          '--headless',
          '--disable-gpu',
          '--no-first-run',
          '--disable-background-networking',
        ],
      })
      try {
        const { lhr } = await lighthouse(
          'http://127.0.0.1:4186/' + route,
          { port: chrome.port, onlyCategories: ['performance', 'accessibility'], logLevel: 'error' },
          form === 'desktop' ? desktop : undefined,
        )
        const tag = route.replace('/', '') + '-' + form + '-' + run
        writeFileSync(out + '/' + tag + '.json', JSON.stringify(lhr))
        const metrics = {
          tag,
          performance: lhr.categories.performance.score * 100,
          accessibility: lhr.categories.accessibility.score * 100,
          ...Object.fromEntries(
            ['largest-contentful-paint', 'cumulative-layout-shift', 'total-blocking-time'].map((k) => [
              k,
              lhr.audits[k].numericValue,
            ]),
          ),
        }
        console.log(JSON.stringify(metrics))
        scores.push(metrics)
        writeFileSync(out + '/scores.json', JSON.stringify(scores, null, 2))
      } finally {
        await chrome.kill()
      }
    }
  }
}
