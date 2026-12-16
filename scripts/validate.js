import { readFileSync } from 'node:fs'
import { strict as assert } from 'node:assert'
import { dictionaries } from '../src/content.js'
import { dishes, locales, categories, byId } from '../src/model.js'
import { media } from './media.js'
import menu from '../Cappadocia_Premium_Website_Package_V1/05_content/menu.json' with { type: 'json' }
assert.equal(byId.size, dishes.length)
assert.equal(dishes.length, 27)
assert(!menu.currentPricesVerified && !menu.menuApproved)
for (const lang of locales) {
  const d = dictionaries[lang]
  assert.deepEqual(Object.keys(d).sort(), Object.keys(dictionaries.lv).sort())
  assert(Object.values(d).every((v) => typeof v === 'string' && v.trim()))
  for (const cat of categories) assert(d['cat.' + cat])
  for (const dish of dishes) {
    assert(/^[a-z0-9-]+$/.test(dish.id) && dish.names[lang].trim())
    assert.equal(dish.status, 'HISTORICAL_MENU_CANDIDATE')
    assert.deepEqual(dish.sourceIds, ['S08'])
    for (const key of ['priceEUR', 'available', 'dietary', 'allergens', 'assetId'])
      assert.equal(dish[key], null)
  }
}
console.log(
  dishes.length,
  'historical entries,',
  locales.length,
  'locales,',
  Object.keys(dictionaries.lv).length,
  'keys each,',
  Object.keys(media()).length,
  'authorized local photos',
)

for (const dish of dishes)
  for (const suffix of ['', '-small', '-medium']) {
    const bytes = readFileSync('public/feast/' + dish.id + suffix + '.webp')
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP')
  }
