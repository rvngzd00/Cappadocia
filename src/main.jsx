import { Component, useState, useReducer, useLayoutEffect, useEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, useLocation, useNavigate, Navigate } from 'react-router-dom'
import { dictionaries } from './content'
import { locales, route, savedLocale, reducer, restore, pages } from './model'
import { Locale, Table, useLang, useTable, Go, street, Icon, Mark } from './ui'
import { Home, Room, Story, Visit } from './Editorial'
import { Menu, Planner } from './Dining'
import Reservation from './Reservation'
import './fonts.css'
import { Photo } from './Photos'
import './style.css'

const read = (k) => {
  try {
    return localStorage.getItem(k)
  } catch {
    return null
  }
}
const save = (k, v) => {
  try {
    localStorage.setItem(k, v)
    return true
  } catch {
    return false
  }
}
function Language() {
  const { lang, t, rest } = useLang(),
    navigate = useNavigate()
  return (
    <label className="language">
      <Icon name="globe" />
      {lang.toUpperCase()}
      <Icon name="down" />
      <select
        aria-label={t('nav.language')}
        value={lang}
        onChange={(e) => navigate('/' + e.target.value + '/' + rest + location.search)}
      >
        {locales.map((l, i) => (
          <option key={l} value={l} lang={l}>
            {['Latviešu', 'English', 'Русский', 'Türkçe'][i]}
          </option>
        ))}
      </select>
    </label>
  )
}
function Brand() {
  return (
    <Go page="home" className="brand">
      Cappadocia<span>Grill Restaurant</span>
    </Go>
  )
}
function Header() {
  const { t, page } = useLang(),
    { count } = useTable()
  const [open, setOpen] = useState(false),
    toggle = useRef()
  useLayoutEffect(() => {
    if (!open) return
    const others = document.querySelectorAll('main,footer,.skip')
    const wide = matchMedia('(min-width:981px)')
    function close() {
      if (wide.matches) setOpen(false)
    }
    wide.addEventListener('change', close)
    others.forEach((el) => {
      el.inert = true
    })
    return () => {
      others.forEach((el) => {
        el.inert = false
      })
      wide.removeEventListener('change', close)
    }
  }, [open])
  function nav(p) {
    return (
      <Go key={p} page={p} aria-current={page === p ? 'page' : undefined}>
        {t('nav.' + p)}
        {p === 'table' && count > 0 && <b>{count}</b>}
      </Go>
    )
  }
  return (
    <header
      className={(page === 'home' ? 'overlay ' : '') + (open ? 'expanded' : '')}
      onKeyDown={(e) => {
        if (open && e.key === 'Escape') {
          setOpen(false)
          toggle.current.focus()
        }
      }}
    >
      <div className="wrap bar">
        <Brand />
        <nav className="wide">{['menu', 'room', 'story', 'table', 'visit'].map(nav)}</nav>
        <div className="utilities">
          <Language />
          <Go page="reservation" className="btn visit-link">
            {t('nav.reservation')}
            <Icon name="up" />
          </Go>
          <button
            className="toggle"
            ref={toggle}
            aria-label={t(open ? 'nav.close' : 'nav.open')}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            <Icon name={open ? 'close' : 'open'} />
          </button>
        </div>
      </div>
      {open && (
        <nav className="wrap compact" onClick={() => setOpen(false)}>
          {pages.slice(1).map(nav)}
          <div className="nav-view">
            <Photo id="room-wide" decorative eager sizes="95vw" />
            <span>{street}</span>
          </div>
        </nav>
      )}
    </header>
  )
}
function Footer() {
  const { t } = useLang()
  return (
    <footer>
      <div className="wrap">
        <div className="foot">
          <Brand />
          <nav>
            {pages.slice(1).map((p) => (
              <Go key={p} page={p} />
            ))}
          </nav>
          <Language />
        </div>
        <div className="fine">
          <Go page="visit">{street}</Go>
          <span>{t('common.demo')}</span>
          <a href="https://www.cappadociarestaurant.info/">{t('footer.credit')} ↗</a>
          <span>{t('footer.art')}</span>
        </div>
      </div>
    </footer>
  )
}
class Recovery extends Component {
  state = { error: false }
  static getDerivedStateFromError() {
    return { error: true }
  }
  render() {
    return this.state.error ? (
      <div className="wrap section" role="alert">
        {this.props.message} <Go page="home" />
      </div>
    ) : (
      this.props.children
    )
  }
}
function Missing() {
  const { t } = useLang()
  return (
    <div className="wrap section">
      <Mark /> 404<h1>{t('common.notFound')}</h1>
      <Go className="btn primary" page="home">
        {t('common.home')}
      </Go>
    </div>
  )
}
const views = {
  home: Home,
  room: Room,
  visit: Visit,
  story: Story,
  table: Planner,
  menu: Menu,
  reservation: Reservation,
  404: Missing,
}
function Site() {
  const { pathname } = useLocation(),
    fallback = savedLocale(read('cappadocia.lang'))
  const { lang, page, rest } = route(pathname, fallback)
  const [state, dispatch] = useReducer(reducer, null, () => restore(read('cappadocia.table')))
  const [stored, setStored] = useState(true)
  const count = Object.values(state.items).reduce((a, b) => a + b, 0)
  useEffect(() => setStored(save('cappadocia.table', JSON.stringify(state))), [state])
  const t = (key, n) => dictionaries[lang][key].replace('{count}', n)
  const first = useRef(true)
  useLayoutEffect(() => {
    if (pathname === '/') return
    save('cappadocia.lang', lang)
    document.documentElement.lang = lang
    const d = dictionaries[lang]
    const name = d[page === '404' ? 'common.notFound' : 'nav.' + page]
    document.title = page === 'home' ? d['seo.home'] : name + ' | Cappadocia'
    document.querySelector('meta[name=description]').content =
      page === 'home' ? d['seo.description'] : name + ' · ' + d['seo.description']
    if (!first.current) {
      document.querySelector('main').focus({ preventScroll: true })
      window.scrollTo(0, 0)
    }
    first.current = false
  }, [pathname, page, lang])
  if (pathname === '/') return <Navigate replace to={'/' + fallback + '/'} />
  const View = views[page]
  return (
    <Locale.Provider value={{ lang, page, rest, t }}>
      <Table.Provider value={{ state, count, dispatch, stored }}>
        <a href="#main" className="skip">
          {t('common.skip')}
        </a>
        <Header key={pathname} />
        <main tabIndex="-1" id="main">
          <Recovery key={page} message={t('common.error')}>
            <View />
          </Recovery>
        </main>
        <Footer />
      </Table.Provider>
    </Locale.Provider>
  )
}
createRoot(document.getElementById('root')).render(
  // URL-backed search must update the controlled input on each keystroke.
  <BrowserRouter useTransitions={false}>
    <Site />
  </BrowserRouter>,
)
