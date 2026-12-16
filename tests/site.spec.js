import { test as base, expect } from '@playwright/test'
import { AxeBuilder } from '@axe-core/playwright'
import { writeFileSync, readFileSync } from 'node:fs'
import { locales, pages, pathFor } from '../src/model'
import { dictionaries } from '../src/content'

const shot = async (page, name, extra = {}) => {
  await page.evaluate(async (full) => {
    await document.fonts.ready
    // Wait for the browser to apply responsive source changes after viewport resizes.
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    await Promise.all(
      [...document.images]
        .filter((el) => full || el.getBoundingClientRect().top < innerHeight)
        .map(async (img) => {
          if (full) img.loading = 'eager'
          try {
            await img.decode()
          } catch {
            await img.decode()
          }
          if (!img.naturalWidth) throw Error(img.src)
        }),
    )
  }, !!extra.fullPage)
  await page.screenshot({
    path: 'reports/screenshots/' + name + '.png',
    animations: 'disabled',
    ...extra,
  })
}
const test = base.extend({
  page: async ({ page }, runFixture) => {
    const problems = []
    page.on('console', (m) => {
      if (m.type() === 'error') problems.push(m.text())
    })
    page.on('pageerror', (err) => problems.push(err.message))
    page.on('requestfailed', (r) => {
      if (!r.failure()?.errorText.includes('ABORTED')) problems.push(r.url())
    })
    page.on('response', (r) => {
      if (r.status() >= 400) problems.push(r.status() + ' ' + r.url())
    })
    page.on('request', (r) => {
      if (
        r.url().startsWith('http') &&
        !r.url().startsWith('http://127.0.0.1:4186/') &&
        !(
          r.resourceType() === 'image' &&
          r.url().startsWith('https://images.squarespace-cdn.com/content/v1/67f977384f76891e38c5cab8/')
        )
      )
        problems.push(r.url())
    })
    await runFixture(page)
    expect(problems).toEqual([])
  },
})
const sizes = [
  [320, 720],
  [375, 812],
  [390, 844],
  [430, 932],
  [768, 1024],
  [1024, 768],
  [1280, 800],
  [1440, 900],
  [1920, 1080],
  [844, 390],
  [720, 450],
]
for (const lang of locales)
  test('routes and viewport matrix ' + lang, async ({ page }) => {
    const d = dictionaries[lang],
      records = []
    for (const key of [...pages, '404']) {
      const url = pathFor(lang, key)
      await page.goto(url)
      await expect(page.locator('html')).toHaveAttribute('lang', lang)
      await expect(page.locator('h1')).toHaveCount(1)
      await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/)
      await expect(page).toHaveTitle(
        key === 'home'
          ? d['seo.home']
          : d[key === '404' ? 'common.notFound' : 'nav.' + key] + ' | Cappadocia',
      )
      await expect(page.locator('footer')).toContainText(d['common.demo'])
      await expect(page.locator('a[href^="tel:"],a[href^="mailto:"]')).toHaveCount(0)
      if (key === 'home') {
        for (const action of ['menu', 'table'])
          await expect(page.locator('.invitation a[href="' + pathFor(lang, action) + '"]')).toBeVisible()
      }
      if (key === 'visit') {
        const link = await page.locator('main a[href*=google]').first().getAttribute('href')
        expect(decodeURIComponent(link)).toContain('Mārstaļu iela 12, Rīga, LV-1050, Latvia')
        await expect(page.locator('a[href*=instagram]')).toHaveAttribute(
          'href',
          'https://www.instagram.com/cappadocia.riga/',
        )
        await expect(page.locator('main')).toContainText(d['visit.pending'])
      }
      for (const [width, height] of sizes) {
        await page.setViewportSize({ width, height })
        const result = await page.evaluate(async () => {
          await document.fonts.ready
          const root = document.documentElement
          const overflow = [
            ...document.querySelectorAll(
              'h1,h2,h3,.btn,.dish,.landmarks button,.portion,.bar,label,input,.inline',
            ),
          ]
            .filter((el) => el.clientWidth && el.scrollWidth > el.clientWidth + 2)
            .map((el) => el.tagName + ' ' + el.textContent)
          const small = [...document.querySelectorAll('a,button,select,input')]
            .filter(
              (el) =>
                el.offsetWidth && !el.matches('.skip') && (el.offsetWidth < 44 || el.offsetHeight < 44),
            )
            .map((el) => el.outerHTML.slice(0, 60))
          return { overflow, small, scroll: root.scrollWidth - root.clientWidth }
        })
        records.push({ key, width, height, ...result })
        if (['home', 'menu'].includes(key) && [390, 768, 1024, 1440, 1920].includes(width))
          await shot(page, [lang, key, width].join('-'))
      }
      if (key === '404') {
        await page.locator('main a').click()
        await expect(page).toHaveURL(pathFor(lang, 'home'))
      }
    }
    writeFileSync('reports/matrix-' + lang + '.json', JSON.stringify(records, null, 2))
    expect(records.filter((r) => r.scroll || r.small.length || r.overflow.length)).toEqual([])
  })
test('root and route persistence, corruption recovery and browser history', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveURL('/lv/')
  await page.locator('.invitation .primary').click()
  await expect(page.locator('h1')).toHaveText(dictionaries.lv['menu.title'])
  await page.locator('header select').selectOption('tr')
  await expect(page).toHaveURL('/tr/menu')
  await page.goBack()
  await expect(page).toHaveURL('/lv/menu')
  await page.goForward()
  await expect(page.locator('html')).toHaveAttribute('lang', 'tr')
  await page.evaluate(() => localStorage.setItem('cappadocia.table', '{broken'))
  await page.goto('/')
  await expect(page).toHaveURL('/tr/')
  await expect(page.locator('.teaser output')).toHaveText('Misafirler · 2')
  await page.goto('/xx/oops')
  await expect(page.locator('h1')).toHaveText(dictionaries.tr['common.notFound'])
})
test('combined filter, empty, reset, keyboard focus, duplicate add, persistence and export', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-write', 'clipboard-read'])
  await page.goto('/en/menu')
  await page.getByRole('searchbox').fill('sis')
  await page.getByRole('button', { name: 'Salads', exact: true }).click()
  await expect(page.locator('.results')).toContainText('No matching dishes')
  await shot(page, 'empty')
  await page.getByRole('button', { name: 'Reset filters' }).click()
  await expect(page.locator('.dish')).toHaveCount(27)
  await page.getByRole('button', { name: 'Grill', exact: true }).click()
  await page.getByRole('searchbox').fill('TAVUK SIS')
  await expect(page.locator('.dish')).toHaveCount(1)
  await shot(page, 'filter')
  const detail = page.locator('.detail')
  await detail.focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('dialog')).toBeVisible()
  await expect(page.locator('dialog .x')).toBeFocused()
  await expect(page.locator('dialog')).toContainText('earlier menu')
  await shot(page, 'dialog')
  await page.keyboard.press('Escape')
  await expect(detail).toBeFocused()
  await detail.click()
  await page.locator('dialog .primary').click({ clickCount: 2 })
  await expect(page.locator('dialog')).toContainText('Selected portions: 2')
  await page.locator('dialog a').click()
  await page.reload()
  await expect(page.locator('.tally')).toContainText('2')
  await page.locator('header select').selectOption('ru')
  await expect(page.locator('.shortlist')).toContainText('Куриный шашлык')
  await page.locator('header select').selectOption('en')
  await page.getByRole('button', { name: /Remove one/ }).click()
  await expect(page.locator('.tally')).toContainText('1')
  await page.getByText('Copy shortlist').click()
  await expect(page.getByText('Shortlist copied')).toBeVisible()
  const copied = await page.evaluate(() => navigator.clipboard.readText())
  expect(copied).toContain('1 × Chicken shish kebab')
  const download = page.waitForEvent('download')
  await page.getByText('Download shortlist').click()
  expect(readFileSync(await (await download).path(), 'utf8')).toBe(copied)
  await page.emulateMedia({ media: 'print' })
  await expect(page.locator('.print')).toBeVisible()
  await expect(page.locator('header')).toBeHidden()
  await page.emulateMedia({ media: 'screen' })
  await page.evaluate(() => {
    window.print = () => (document.body.dataset.printed = 'yes')
  })
  await page.getByText('Print', { exact: true }).click()
  await expect(page.locator('body')).toHaveAttribute('data-printed', 'yes')
  await page.getByText('Clear selection').click()
  await page.getByText('Cancel').click()
  await expect(page.locator('.portion')).toHaveCount(1)
  await page.getByText('Clear selection').click()
  await page.getByText('Confirm', { exact: true }).click()
  await expect(page.locator('.portion')).toHaveCount(0)
})
test('planner bounds, positions, collision and overflow list', async ({ page }) => {
  await page.goto('/en/table')
  const guests = page.locator('.guests button')
  await guests.first().click()
  await expect(guests.first()).toBeDisabled()
  for (let n = 1; n < 12; n++) await guests.last().click()
  await expect(guests.last()).toBeDisabled()
  const add = page.locator('.dish .add')
  for (let n = 0; n < 12; n++) await add.first().click()
  await expect(add.first()).toBeDisabled()
  for (let i = 1; i < 10; i++) await add.nth(i).click()
  await expect(page.locator('.oak .plate')).toHaveCount(8)
  await expect(page.locator('.overflow li')).toHaveCount(2)
  await expect(page.locator('.tally')).toContainText('21')
  await expect(page.locator('body')).not.toContainText('€')
  await page.reload()
  await expect(page.locator('.guests output')).toContainText('12')
  await page.waitForSelector('.plate')
  await page.evaluate(() => window.scrollTo(0, 0))
  await shot(page, 'table-many', { fullPage: true })
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height })
    expect(
      await page.evaluate(() => {
        const r = [...document.querySelectorAll('.oak>button,.portion')].map((e) =>
          e.getBoundingClientRect(),
        )
        return r.some(
          (a, i) =>
            a.right > innerWidth ||
            a.left < 0 ||
            r
              .slice(i + 1)
              .some((b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top),
        )
      }),
    ).toBe(false)
  }
})
test('mobile navigation, touch, room, keyboard, reduced motion and offline fallback', async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/en/')
  await page.keyboard.press('Tab')
  await expect(page.locator('.skip')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('main')).toBeFocused()
  await page.locator('.toggle').click()
  await page.keyboard.press('Escape')
  await expect(page.locator('.toggle')).toBeFocused()
  await page.locator('.toggle').click()
  await shot(page, 'mobile-nav')
  await page.locator('.compact a[href="/en/room"]').click()
  await expect(page.locator('h1')).toHaveText(dictionaries.en['room.title'])
  await expect(page.locator('.landmarks button')).toHaveCount(6)
  await expect(page.locator('.stage img')).toBeVisible()
  await page.locator('.switch button').last().click()
  await page.locator('.stage img').evaluate((img) => img.decode())
  await context.setOffline(true)
  const facts = new Set()
  for (const b of await page.locator('.landmarks button').all()) {
    await b.focus()
    await page.keyboard.press('Space')
    await expect(b).toHaveAttribute('aria-pressed', 'true')
    facts.add(await page.locator('.annotation').innerText())
  }
  expect(facts.size).toBe(6)
  expect(await page.locator('.annotation p').evaluate((e) => getComputedStyle(e).animationName)).toBe(
    'none',
  )
  await shot(page, 'room-active')
  await context.setOffline(false)
})
test.describe('phone tapping', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } })
  test('guest count and shortlist on touch', async ({ page }) => {
    await page.goto('/lv/')
    await page.locator('.teaser .guests button').last().tap()
    await expect(page.locator('.teaser output')).toContainText('3')
    await shot(page, 'guests-three')
    await page.locator('.teaser a').tap()
    await expect(page.locator('h1')).toHaveText(dictionaries.lv['table.title'])
    await expect(page.locator('.guests output')).toContainText('3')
    await page.locator('.selection>.line a').tap()
    await page.locator('.dish .add').first().tap()
    await page.locator('.tray').tap()
    await expect(page.locator('.portion')).toHaveCount(1)
    await shot(page, 'phone-table')
    await page.locator('.portion button').first().tap()
    await expect(page.locator('.portion')).toHaveCount(0)
    await page.goto('/lv/room')
    await page.locator('.landmarks button').first().tap()
    await expect(page.locator('.landmarks button').first()).toHaveAttribute('aria-pressed', 'true')
  })
})
test('reservation validation and local summary without transmission or storage', async ({ page }) => {
  await page.goto('/en/reservation', { waitUntil: 'networkidle' })
  const requests = []
  page.on('request', (r) => requests.push(r.url()))
  const storage = () => page.evaluate(() => JSON.stringify([localStorage, sessionStorage]))
  const before = await storage()
  await page.locator('#date').fill('2000-02-01')
  await page.locator('#guests').fill('21')
  await page.locator('#notes').fill('x'.repeat(301))
  await page.locator('form button').click()
  await expect(page.locator('[aria-invalid=true]')).toHaveCount(4)
  await expect(page.locator('#date')).toBeFocused()
  await page.locator('#date').fill('2099-12-01')
  await page.locator('#time').fill('18:30')
  await page.locator('#guests').fill('4')
  await page.locator('#notes').fill('Window if possible')
  await page.locator('#contact').fill('local-only.invalid')
  await page.locator('form button').click()
  await expect(page.locator('.summary')).toContainText('Window if possible')
  await expect(page.locator('.summary')).toContainText('not a reservation')
  await page.evaluate(() => window.scrollTo(0, 0))
  await shot(page, 'reservation-summary')
  await page.locator('.summary button').click()
  await expect(page.locator('#contact')).toHaveValue('')
  expect(await storage()).toBe(before)
  expect(requests).toEqual([])
})
test('axe checks critical screens and dialog', async ({ page }) => {
  const findings = {}
  for (const key of pages) {
    await page.goto('/en/' + (key === 'home' ? '' : key))
    await page.locator('h1').waitFor()
    if (key === 'table') await page.locator('.dish .add').first().click()
    if (key === 'reservation') await page.locator('form button').click()
    const scan = async (name) => {
      const result = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze()
      findings[name] = {
        passes: result.passes.length,
        incomplete: result.incomplete.map((i) => i.id),
        issues: result.violations.map((v) => [v.id, v.nodes.map((n) => [n.target, n.failureSummary])]),
      }
    }
    await scan(key)
    if (key === 'menu') {
      await page.locator('.detail').first().click()
      await scan('dialog')
    }
  }
  writeFileSync('reports/axe.json', JSON.stringify(findings, null, 2))
  expect(Object.values(findings).flatMap((f) => f.issues)).toEqual([])
})
test('mobile menu, dialog controls, clipboard denial and performance sample', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/en/menu')
  await page.getByRole('searchbox').fill('sis')
  await page.getByRole('button', { name: 'Grill', exact: true }).click()
  await page.locator('.detail').click()
  await page.keyboard.press('Tab')
  await expect(page.locator('dialog .primary')).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.locator('dialog a')).toBeFocused()
  await page.keyboard.press('Tab')
  await page.keyboard.press('Tab')
  expect(await page.evaluate(() => !!document.activeElement.closest('dialog'))).toBe(true)
  await shot(page, 'dialog-mobile')
  await page.locator('dialog .x').click()
  const times = await page.locator('.add').evaluate(async (el) => {
    const samples = []
    for (let i = 0; i < 8; i++) {
      const start = performance.now()
      el.click()
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      samples.push(performance.now() - start)
    }
    return samples
  })
  writeFileSync(
    'reports/interaction.json',
    JSON.stringify(
      { name: 'Menu add to second animation frame, synthetic clicks, no throttling', ms: times },
      null,
      2,
    ),
  )
  await page.locator('.catalog-title a').click()
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }))
  await page.getByText('Copy shortlist').click()
  await expect(page.getByText('Copy failed. Use download instead.')).toBeVisible()
})
test('full journey and wide captures', async ({ page }) => {
  await page.goto('/lv/')
  await page.locator('.backdrop img').waitFor()
  await shot(page, 'home-full', { fullPage: true })
  await page.locator('.teaser .guests button').last().click()
  await page.locator('.teaser .guests button').last().click()
  await shot(page, 'guests-four')
  await page.locator('.preview-menu .dish .add').first().click()
  await expect(page.locator('.preview-menu .catalog-title a')).toContainText('1')
  await page.locator('.preview-menu .dish .add').nth(1).click()
  await page.locator('.preview-menu .dish .add').nth(2).click()
  await page.locator('.preview-menu .catalog-title a').click()
  await expect(page.locator('h1')).toHaveText(dictionaries.lv['table.title'])
  await page.evaluate(() => window.scrollTo(0, 0))
  await shot(page, 'table', { fullPage: true })
  await page.locator('header a[href="/lv/visit"]').click()
  await expect(page.locator('h1')).toHaveText(dictionaries.lv['visit.title'])
  await shot(page, 'visit')
  await page.locator('main a[href="/lv/reservation"]').click()
  await expect(page.locator('form')).toBeVisible()
})
test('picker dialog goes back to current selection and preserves scroll target', async ({ page }) => {
  await page.goto('/en/table')
  await page.locator('.detail').first().click()
  await page.locator('dialog .primary').click()
  await page.locator('dialog a').click()
  await expect(page.locator('.portion')).toBeInViewport()
  await expect(page.locator('dialog')).toHaveCount(0)
})
test('photo chapters, depth, details, zoom and localized filtered landing', async ({ page }) => {
  await page.goto('/en/')
  const chapters = page.locator('.chapters button')
  await page.mouse.move(1120, 440)
  await expect(page.locator('.hero')).toHaveAttribute('style', /--x/)
  await chapters.nth(1).click()
  await shot(page, 'hero-room')
  await page.locator('.invitation .primary').click()
  await expect(page).toHaveURL('/en/room')
  await page.locator('.switch button').last().click()
  await page.locator('.spot').last().click()
  await expect(page.locator('.annotation')).toContainText('natural edge')
  await shot(page, 'room-detail')
  await page.locator('button.zoom').click()
  await page.locator('dialog .spot').nth(1).click()
  await expect(page.locator('dialog h2')).toHaveText('Banquette')
  await page.keyboard.press('Escape')
  await page.locator('header .brand').click()
  await chapters.last().click()
  await shot(page, 'hero-dessert')
  await page.locator('.invitation .primary').click()
  await expect(page.locator('.dish')).toHaveCount(2)
  await page.locator('header select').selectOption('ru')
  await expect(page.locator('.dish')).toHaveCount(2)
  await expect(page.locator('.results')).toContainText('Пахлава')
  await shot(page, 'locale-switch')
})
test('phone chapters, interactive table plates, category visibility and contact screens', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/en/')
  await page.locator('.chapters button').nth(1).click()
  await shot(page, 'phone-room')
  await page.locator('.chapters button').last().click()
  await shot(page, 'phone-dessert')
  await page.locator('.invitation .primary').click()
  await expect(page.locator('.filters [aria-pressed=true]')).toBeInViewport({ ratio: 1 })
  await shot(page, 'phone-filter')
  await page.goto('/en/table')
  await shot(page, 'phone-dinner')
  await page.locator('.oak button').nth(1).click()
  await page.locator('.oak button').click()
  await expect(page.locator('.oak b')).toContainText('× 2')
  await page.reload()
  await expect(page.locator('.oak b')).toContainText('× 2')
  for (const name of ['reservation', 'visit', 'story']) {
    await page.goto('/lv/' + name)
    await shot(page, 'phone-' + name)
  }
})
test('unavailable remote media keeps restaurant navigation and six descriptions usable', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.route('https://images.squarespace-cdn.com/**', (r) =>
    r.fulfill({ status: 200, contentType: 'image/jpeg', body: '' }),
  )
  await page.goto('/en/')
  await expect(page.locator('.backdrop .plate')).toBeVisible()
  await expect(page.locator('.chapters')).toHaveCount(0)
  await expect(page.locator('.invitation .primary')).toBeVisible()
  await page.goto('/en/room')
  await expect(page.locator('.stage')).toHaveCount(0)
  await expect(page.locator('.landmarks button')).toHaveCount(6)
  await page.locator('.landmarks button').last().click()
  await expect(page.locator('.annotation')).toContainText('natural edge')
  await shot(page, 'no-photos')
})
test('rapid typing, deletion and language switch preserve the exact query', async ({ page }) => {
  await page.goto('/en/menu')
  const input = page.getByRole('searchbox')
  await input.pressSequentially('chicken')
  await expect(input).toHaveValue('chicken')
  await expect(page.locator('.dish')).toHaveCount(2)
  await input.press('Backspace')
  await expect(input).toHaveValue('chicke')
  await page.locator('header select').selectOption('tr')
  await expect(input).toHaveValue('chicke')
  await expect(page.locator('html')).toHaveAttribute('lang', 'tr')
})
