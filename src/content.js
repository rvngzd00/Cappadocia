import experience from './experience.json' with { type: 'json' }
import lv from '../content/translations/lv.json' with { type: 'json' }
import en from '../content/translations/en.json' with { type: 'json' }
import ru from '../content/translations/ru.json' with { type: 'json' }
import tr from '../content/translations/tr.json' with { type: 'json' }
import extra from './extra.json' with { type: 'json' }
import { locales } from './model.js'
const originals = { lv, en, ru, tr }
export const dictionaries = Object.fromEntries(
  locales.map((lang, i) => [
    lang,
    {
      ...originals[lang],
      ...Object.fromEntries(Object.entries({ ...extra, ...experience }).map(([k, row]) => [k, row[i]])),
    },
  ]),
)
