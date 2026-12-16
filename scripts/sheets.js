import { chromium } from 'playwright'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { locales } from '../src/model.js'
const root = resolve('reports/screenshots')
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 1050, height: 500 } })
for (const [name, files, columns] of [
  ...['home', 'menu'].map((k) => [
    k,
    [390, 768, 1024, 1440, 1920].flatMap((w) => locales.map((l) => l + '-' + k + '-' + w)),
    4,
  ]),
  [
    'phone',
    [
      'phone-table',
      'phone-filter',
      'phone-reservation',
      'phone-visit',
      'phone-story',
      'phone-room',
      'phone-dessert',
      'phone-dinner',
      'no-photos',
    ],
    3,
  ],
  [
    'states',
    [
      'mobile-nav',
      'room-active',
      'dialog-mobile',
      'reservation-summary',
      'filter',
      'locale-switch',
      'hero-room',
      'hero-dessert',
      'room-detail',
    ],
    3,
  ],
  ['sections', ['home-full', 'table-many', 'table', 'visit', 'filter', 'empty'], 3],
]) {
  await p.goto(pathToFileURL(root + '/').href)
  const html = files.map((f) => '<div>' + f + '<img src="' + f + '.png"></div>').join('')
  await p.setContent(
    '<style>body{display:grid;grid-template-columns:repeat(' +
      columns +
      ',1fr);gap:10px;background:#443225;color:white;font:16px sans-serif}img{display:block;width:100%;margin-top:5px}</style>' +
      html,
  )
  await p.screenshot({ path: root + '/sheet-' + name + '.png', fullPage: true })
}
await b.close()
