import { chromium, webkit, firefox } from 'playwright'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { locales, pages, pathFor } from '../src/model.js'
import { strict as assert } from 'node:assert'
const origin = 'http://127.0.0.1:4186'
const ext = mkdtempSync(join(tmpdir(), 'cappadocia-zoom-'))
try {
  // Temporary extension, only in a new disposable Chromium context on this local test origin.
  writeFileSync(
    join(ext, 'manifest.json'),
    JSON.stringify({
      name: 'Local zoom test',
      version: '1.0',
      manifest_version: 3,
      background: { service_worker: 'zoom.js' },
    }),
  )
  writeFileSync(join(ext, 'zoom.js'), 'chrome.runtime.onInstalled.addListener(()=>{})')
  for (const engine of [chromium, webkit, firefox]) {
    const zoom = engine === chromium
    const profile = join(ext, 'profile')
    if (engine === firefox)
      for (const folder of ['profile', 'Downloads', 'Library/Application Support/Firefox/Profiles'])
        mkdirSync(join(ext, folder), { recursive: true })
    const session =
      engine === firefox
        ? await firefox.launchPersistentContext(profile, {
            env: {
              ...process.env,
              HOME: ext,
              CFFIXED_USER_HOME: ext,
              XRE_PROFILE_PATH: profile,
              XRE_PROFILE_LOCAL_PATH: profile,
            },
          })
        : zoom
          ? await chromium.launchPersistentContext('', {
              channel: 'chromium',
              headless: true,
              viewport: { width: 1440, height: 900 },
              args: ['--disable-extensions-except=' + ext, '--load-extension=' + ext],
            })
          : await engine.launch()
    try {
      const page = zoom ? session.pages()[0] : await session.newPage()
      const errors = []
      page.on('pageerror', (e) => errors.push(e.message))
      page.on('console', (m) => {
        if (m.type() === 'error') errors.push(m.text())
      })
      if (zoom) {
        await page.goto(origin + '/lv/')
        const worker =
          session.serviceWorkers()[0] || (await session.waitForEvent('serviceworker', { timeout: 5000 }))
        await worker.evaluate(async () => {
          const [tab] = await globalThis.chrome.tabs.query({ active: true })
          await globalThis.chrome.tabs.setZoom(tab.id, 2)
        })
        await page.waitForFunction(() => window.devicePixelRatio === 2, null, { timeout: 5000 })
      }
      const widths = zoom ? [720] : [390, 1440]
      for (const width of widths) {
        if (!zoom) await page.setViewportSize({ width, height: width === 390 ? 844 : 900 })
        for (const lang of locales)
          for (const route of pages) {
            await page.goto(origin + pathFor(lang, route))
            await page.waitForSelector('h1', { timeout: 5000 })
            const rect = await page.evaluate(async () => {
              await document.fonts.ready
              return [innerWidth, innerHeight, devicePixelRatio, document.documentElement.scrollWidth]
            })
            if (lang === 'lv' && route === 'home') {
              await page.locator('.backdrop img').evaluate((img) => img.decode())
              console.log(engine.name(), rect)
              await page.screenshot({
                path: 'reports/screenshots/' + engine.name() + '-' + width + '.png',
              })
            }
            assert.equal(rect[0], width)
            assert.equal(rect[3], width, lang + ' ' + route)
          }
        await page.goto(origin + '/tr/menu')
        await page.locator('input').pressSequentially('sis')
        assert.equal(await page.locator('input').inputValue(), 'sis')
        await page.waitForFunction(() => document.querySelectorAll('.detail').length === 1)
        await page.locator('.detail').click({ timeout: 4000 })
        await page.locator('dialog .primary').click({ timeout: 4000 })
        await page.keyboard.press('Escape')
        assert.equal(await page.locator('dialog').count(), 0)
        console.log(engine.name(), width, '28 routes, dialog and shortlist')
      }
      console.log(errors)
      assert.equal(errors.length, 0)
    } finally {
      await session.close()
    }
  }
} finally {
  rmSync(ext, { recursive: true, force: true })
}
