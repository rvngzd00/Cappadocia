import menu from '../Cappadocia_Premium_Website_Package_V1/05_content/menu.json' with { type: 'json' }
export const locales = ['lv', 'en', 'ru', 'tr']
export const pages = ['home', 'menu', 'room', 'table', 'story', 'visit', 'reservation']
export const categories = [...new Set(menu.items.map((d) => d.category))]
export const dishes = menu.items
export const byId = new Map(dishes.map((d) => [d.id, d]))
export const pathFor = (lang, page) => '/' + lang + '/' + (page === 'home' ? '' : page)
export const savedLocale = (value) => (locales.includes(value) ? value : 'lv')
export function route(path, fallback) {
  const [, prefix, ...parts] = path.split('/')
  const slug = parts.join('/').replace(/\/$/, '')
  if (!locales.includes(prefix)) return { lang: savedLocale(fallback), page: '404', rest: path.slice(1) }
  return {
    lang: prefix,
    page: slug === '' ? 'home' : pages.slice(1).includes(slug) ? slug : '404',
    rest: parts.join('/'),
  }
}
export function normalize(value, lang) {
  return value
    .toLocaleLowerCase(lang)
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replaceAll('ı', 'i')
    .trim()
    .replace(/\s+/g, ' ')
}
export function search(query, category, lang) {
  return dishes.filter(
    (d) =>
      (!category || d.category === category) &&
      [lang, 'tr'].some((l) => normalize(d.names[l], l).includes(normalize(query, l))),
  )
}
export const initial = { version: 1, guests: 2, items: {} }
const inRange = (n) => Number.isInteger(n) && n >= 1 && n <= 12
export function restore(raw) {
  try {
    const value = JSON.parse(raw)
    if (
      value?.version !== 1 ||
      !inRange(value.guests) ||
      !value.items ||
      typeof value.items !== 'object' ||
      Array.isArray(value.items)
    )
      return initial
    const items = Object.fromEntries(
      Object.entries(value.items).filter(([id, n]) => byId.has(id) && inRange(n)),
    )
    return { ...initial, guests: value.guests, items }
  } catch {
    return initial
  }
}
export function reducer(state, { type, id, n }) {
  if (type === 'guests' && inRange(n)) return { ...state, guests: n }
  if (type === 'clear') return { ...state, items: {} }
  if (!byId.has(id) || !['add', 'remove'].includes(type)) return state
  const items = { ...state.items }
  const count = (items[id] || 0) + (type === 'add' ? 1 : -1)
  if (count === 0) delete items[id]
  else if (inRange(count)) items[id] = count
  else return state
  return { ...state, items }
}
export function total(items, source = menu) {
  if (!source.menuApproved || !source.currentPricesVerified || !Object.keys(items).length) return null
  let cents = 0
  for (const [id, n] of Object.entries(items)) {
    const price = source.items.find((d) => d.id === id)?.priceEUR
    if (!Number.isFinite(price) || price < 0) return null
    cents += Math.round(price * 100) * n
  }
  return cents / 100
}
export function today() {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Riga' }).format(new Date())
}
export function validate({ date, time, guests, notes }, now = today()) {
  const errors = {}
  if (
    !/^\d{4}-\d\d-\d\d$/.test(date) ||
    date < now ||
    !Number.isFinite(Date.parse(date)) ||
    new Date(date).toISOString().slice(0, 10) !== date
  )
    errors.date = 'reserve.dateError'
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) errors.time = 'reserve.timeError'
  if (!Number.isInteger(+guests) || +guests < 1 || +guests > 20) errors.guests = 'reserve.guestError'
  if (notes.length > 300) errors.notes = 'reserve.notesError'
  return errors
}
