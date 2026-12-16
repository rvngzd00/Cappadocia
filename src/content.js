import experience from './experience.json' with { type: 'json' }
import lv from '../Cappadocia_Premium_Website_Package_V1/05_content/translations/lv.json' with { type: 'json' }
import en from '../Cappadocia_Premium_Website_Package_V1/05_content/translations/en.json' with { type: 'json' }
import ru from '../Cappadocia_Premium_Website_Package_V1/05_content/translations/ru.json' with { type: 'json' }
import tr from '../Cappadocia_Premium_Website_Package_V1/05_content/translations/tr.json' with { type: 'json' }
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
