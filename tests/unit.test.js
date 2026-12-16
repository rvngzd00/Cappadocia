// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { render, fireEvent, screen } from '@testing-library/react'
import { createElement as h, useReducer } from 'react'
import { Guests, Table, Locale } from '../src/ui.jsx'
import {
  normalize,
  search,
  initial,
  byId,
  reducer,
  restore,
  total,
  validate,
  route,
  pathFor,
  pages,
  locales,
  dishes,
  categories,
} from '../src/model'
import { dictionaries } from '../src/content'
describe('historical catalog', () => {
  it('has unique, fully localized names, historical source and unknown price', () => {
    expect(byId.size).toBe(27)
    expect(dishes).toHaveLength(27)
    for (const d of dishes) {
      expect(d.sourceIds).toEqual(['S08'])
      expect(d.priceEUR).toBeNull()
      expect(d.available).toBeNull()
      expect(Object.keys(d.names).sort()).toEqual([...locales].sort())
    }
  })
  it('keeps locale tokens, categories and substitutions in sync', () => {
    for (const lang of locales) {
      const d = dictionaries[lang]
      expect(Object.keys(d).sort()).toEqual(Object.keys(dictionaries.lv).sort())
      for (const key of Object.keys(d)) {
        expect(d[key].trim()).toBeTruthy()
        expect(d[key].includes('{count}')).toBe(dictionaries.lv[key].includes('{count}'))
      }
      for (const cat of categories) expect(d['cat.' + cat]).toBeTruthy()
    }
  })
  it('normalizes Turkish, Russian and Latvian', () => {
    expect(normalize('ÇIĞ İŞ ı', 'tr')).toBe('cig is i')
    expect(search('TAVUK SIS', 'grill', 'ru')[0].id).toBe('tavuk-sis')
    expect(search('CACIK', '', 'en')[0].id).toBe('cacik')
    expect(search('KUŞBAŞI', 'salad', 'lv')).toEqual([])
    expect(search('ПАХЛАВА', '', 'ru')[0].id).toBe('baklava')
    expect(search('lecu', '', 'lv')[0].id).toBe('mercimek')
  })
})
describe('shortlist', () => {
  it('increments to 12, decrements to zero, keeps insertion order and guest limits', () => {
    let s = initial
    for (let i = 0; i < 15; i++) s = reducer(s, { type: 'add', id: 'tea' })
    expect(s.items.tea).toBe(12)
    s = reducer(s, { type: 'add', id: 'adana' })
    expect(Object.keys(s.items)).toEqual(['tea', 'adana'])
    for (let i = 0; i < 13; i++) s = reducer(s, { type: 'remove', id: 'tea' })
    expect(s.items).toEqual({ adana: 1 })
    expect(reducer(s, { type: 'guests', n: 12 }).guests).toBe(12)
    for (const n of [13, 0, 1.1, '2']) expect(reducer(s, { type: 'guests', n })).toBe(s)
    expect(reducer(s, { type: 'clear' })).toEqual(initial)
    expect(initial.items).toEqual({})
  })
  it('drops corrupt, stale and unrelated data', () => {
    for (const raw of ['!', '[]', 'null', '{"version":2}', '{"version":1,"guests":0,"items":{}}'])
      expect(restore(raw)).toEqual(initial)
    expect(
      restore(
        '{"version":1,"guests":4,"contact":"discard","items":{"tea":4,"unknown":1,"adana":13,"__proto__":9}}',
      ),
    ).toEqual({ version: 1, guests: 4, items: { tea: 4 } })
  })
  it('shows no total until every selected price and the menu are verified', () => {
    const source = {
      menuApproved: true,
      currentPricesVerified: true,
      items: [
        { id: 'tea', priceEUR: 2.55 },
        { id: 'coffee', priceEUR: null },
      ],
    }
    expect(total({ tea: 2 })).toBeNull()
    expect(total({ tea: 2 }, source)).toBe(5.1)
    expect(total({ tea: 2, coffee: 1 }, source)).toBeNull()
    expect(total({ tea: 2 }, { ...source, currentPricesVerified: false })).toBeNull()
  })
  it('renders a localized stepper with an accessible lower bound', () => {
    function Test() {
      const [state, dispatch] = useReducer(reducer, initial)
      return h(
        Locale.Provider,
        { value: { t: (k) => dictionaries.en[k] } },
        h(Table.Provider, { value: { state, dispatch } }, h(Guests)),
      )
    }
    render(h(Test))
    const less = screen.getByRole('button', { name: 'Remove a guest' })
    fireEvent.click(less)
    expect(less.disabled).toBe(true)
    expect(screen.getByText('Guests · 1')).toBeTruthy()
  })
})
it('round trips every route and preserves unknown paths', () => {
  for (const lang of locales)
    for (const page of pages) expect(route(pathFor(lang, page))).toMatchObject({ lang, page })
  expect(route('/bad', 'tr').page).toBe('404')
  expect(route('/lv/unknown/test').rest).toBe('unknown/test')
  expect(route('/en/home').page).toBe('404')
})
it('rejects invalid date, time, guests and notes with explicit boundaries', () => {
  const now = '2026-03-01',
    plan = { date: now, time: '00:00', guests: 20, notes: 'x'.repeat(300) }
  expect(validate(plan, now)).toEqual({})
  for (const date of ['2026-02-28', '2027-02-29', '2026-04-31', '', '2026-14-90'])
    expect(validate({ ...plan, date }, now).date).toBeTruthy()
  expect(
    Object.keys(validate({ ...plan, guests: 1.5, time: '24:00', notes: plan.notes + 'x' }, now)),
  ).toEqual(['time', 'guests', 'notes'])
})
