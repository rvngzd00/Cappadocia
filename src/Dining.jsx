import { plateSources, tableSizes } from './plates'
import { useState, useRef, useLayoutEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { total, byId, search, categories } from './model'
import { Icon, Modal, Label, Go, useLang, useTable, Guests, street } from './ui'

export function Plate({ id, thumb = false, onTable = false }) {
  return (
    <img
      className="plate"
      width="360"
      height="360"
      alt=""
      loading={onTable ? 'eager' : 'lazy'}
      srcSet={thumb || onTable ? plateSources(id) : undefined}
      sizes={thumb ? '(max-width:740px) 70px, 100px' : onTable ? tableSizes : undefined}
      src={'/feast/' + id + '.webp'}
    />
  )
}
function DishName({ dish }) {
  const { lang } = useLang()
  return <span className="dish-name">{dish.names[lang]}</span>
}
function Portion({ dish, full = false }) {
  const { t, lang } = useLang(),
    { state, dispatch } = useTable()
  const n = state.items[dish.id] || 0
  const action = n === 12 ? 'table.limit' : 'table.add'
  return (
    <button
      className={full ? 'btn primary' : 'add'}
      disabled={n === 12}
      aria-label={t(action) + ' · ' + dish.names[lang] + (n ? ' · ' + t('table.count', n) : '')}
      onClick={() => dispatch({ type: 'add', id: dish.id })}
    >
      {full && t(action)}
      {n > 0 && <span aria-hidden="true">{n}</span>}
      {n < 12 && <Icon name="plus" />}
    </button>
  )
}
// Editorial pairings are suggestions only, never dish or ingredient claims.
const pairings = {
  soup: 'humus',
  grill: 'coban',
  fish: 'mevsim',
  salad: 'urfa',
  side: 'tavuk-sis',
  starter: 'adana',
  share: 'cacik',
  dessert: 'tea',
  drink: 'baklava',
}
export function Menu({ preview = false, picker = false }) {
  const { t, lang } = useLang(),
    { count } = useTable()
  const [params, setParams] = useSearchParams()
  const category = categories.includes(params.get('category')) ? params.get('category') : ''
  const query = params.get('q') || ''
  function setFilter(cat, q) {
    setParams(
      { ...(cat && { category: cat }), ...(q && { q }) },
      { replace: true, preventScrollReset: true },
    )
  }
  const [selected, show] = useState(null)

  const searchRef = useRef()
  const [end, setEnd] = useState(false)
  const filterList = useRef()
  useLayoutEffect(() => {
    // Reveal the active category without moving the document vertically.
    const list = filterList.current
    const active = list.querySelector('[aria-pressed=true]')
    if (!active) return
    function reveal() {
      if (list.scrollWidth <= list.clientWidth) return
      const x = active.getBoundingClientRect().left - list.getBoundingClientRect().left
      list.scrollLeft += x - (list.clientWidth - active.offsetWidth) / 2
    }
    const observer = new ResizeObserver(reveal)
    observer.observe(list)
    observer.observe(active)
    reveal()
    return () => observer.disconnect()
  }, [category, lang])
  const found = search(query, category, lang)
  const featured = ['adana', 'humus', 'platter2', 'baklava']
  const shown =
    preview && !query && !category
      ? featured.map((id) => byId.get(id))
      : preview
        ? found.slice(0, 4)
        : found
  const Heading = preview || picker ? 'h2' : 'h1'
  function reset() {
    setFilter('', '')
    searchRef.current.focus()
    searchRef.current.closest('.catalog').querySelector('.filters').scrollLeft = 0
  }
  return (
    <div className={'catalog' + (picker ? ' picker' : ' wrap section')}>
      <div className="catalog-title">
        <div>
          <Label>{t('previous')}</Label>
          <Heading>{t(preview ? 'menu.focus' : 'menu.title')}</Heading>
        </div>
        {!picker && (
          <Go page="table" className="btn" aria-live="polite">
            <Icon name="table" />
            {t('nav.table')} · {count}
          </Go>
        )}
      </div>
      <p className="notice">
        {t('menu.notice')} {t('illustration')}
      </p>
      <div className="browse">
        <div className="tools">
          <div className="field">
            <Icon name="search" />
            <input
              ref={searchRef}
              aria-label={t('menu.search')}
              value={query}
              type="search"
              placeholder={t('menu.search')}
              autoComplete="off"
              onChange={(e) => setFilter(category, e.target.value)}
            />
          </div>
          <div className={'filter-window' + (end ? ' end' : '')}>
            <div
              className="filters"
              ref={filterList}
              onScroll={(e) => {
                const el = e.currentTarget
                setEnd(el.scrollWidth - el.scrollLeft - el.clientWidth < 2)
              }}
              role="group"
              aria-label={t('filter')}
            >
              {[
                '',
                'grill',
                'starter',
                'share',
                ...categories.filter((c) => !['grill', 'starter', 'share'].includes(c)),
              ]
                .filter(
                  (c) => !preview || ['', 'grill', 'starter', 'dessert', 'drink', 'share'].includes(c),
                )
                .map((c) => (
                  <button key={c} aria-pressed={category === c} onClick={() => setFilter(c, query)}>
                    {t(c ? 'cat.' + c : 'menu.all')}
                  </button>
                ))}
            </div>
          </div>
        </div>
        <div className="results">
          <div className="line">
            <span role="status">{t('menu.results', preview ? shown.length : found.length)}</span>
            <button onClick={reset} disabled={!query && !category}>
              {t('menu.reset')}
            </button>
          </div>
          {!shown.length && <p>{t('menu.empty')}</p>}
          {shown.map((dish) => (
            <div key={dish.id} className="dish">
              <button className="detail" onClick={() => show(dish)} aria-haspopup="dialog">
                <Plate id={dish.id} thumb />
                <DishName dish={dish} />
                <span className="category">{t('cat.' + dish.category)}</span>
                <Icon name="up" />
              </button>
              <Portion dish={dish} />
            </div>
          ))}
          {!picker && !preview && (
            <Go page="visit" className="inline">
              {t('nav.visit')}
              <Icon name="arrow" />
            </Go>
          )}
          {preview && (
            <Go className="inline" page={'menu' + (params.size ? '?' + params : '')}>
              {t('moreMenu')}
              <Icon name="arrow" />
            </Go>
          )}
        </div>
      </div>
      {selected && (
        <Modal close={() => show(null)}>
          <Plate id={selected.id} />
          <Label>{t('cat.' + selected.category)}</Label>
          <h2 id="modal-title">
            <DishName dish={selected} />
          </h2>
          <p className="pairing">
            {t('pair')} <strong>{byId.get(pairings[selected.category]).names[lang]}</strong>
          </p>
          <small>
            {t('menu.notice')} {t('illustration')} {t('menu.allergensUnknown')}
          </small>
          <div className="actions">
            <Portion dish={selected} full />
            {picker ? (
              <a href="#selection" className="inline" onClick={() => show(null)}>
                {t('nav.table')} · {count}
                <Icon name="arrow" />
              </a>
            ) : (
              <Go page="table" onClick={() => show(null)} className="inline">
                {t('nav.table')} · {count}
                <Icon name="arrow" />
              </Go>
            )}
          </div>
          <small role="status">{t('table.count', count)}</small>
        </Modal>
      )}
    </div>
  )
}
function Plan({ entries }) {
  const { t, lang } = useLang(),
    { dispatch } = useTable()
  const shown = entries.length ? entries.slice(0, 8) : ['humus', 'adana', 'coban'].map((id) => [id, 0])
  return (
    <figure className="diagram">
      <div className={'oak places-' + shown.length}>
        {shown.map(([id, n]) => (
          <button key={id} disabled={n === 12} onClick={() => dispatch({ type: 'add', id })}>
            <Plate id={id} onTable />
            <b key={n}>{n ? '× ' + n : '+'}</b>
            <span>{byId.get(id).names[lang]}</span>
            <span className="sr-only"> {t(n === 12 ? 'table.limit' : 'table.add')}</span>
          </button>
        ))}
      </div>
      {entries.length === 0 && (
        <div className="suggest">
          {t('table.suggest')} · {t('table.empty')}
        </div>
      )}
      {entries.length > 8 && (
        <div className="overflow">
          <strong>{t('overflow')}</strong>
          <ol start="9">
            {entries.slice(8).map(([id, n]) => (
              <li key={id}>
                {byId.get(id).names[lang]} × {n}
              </li>
            ))}
          </ol>
        </div>
      )}
      <figcaption>{t('table.diagram')}</figcaption>
    </figure>
  )
}
function Exports({ entries }) {
  const { t, lang } = useLang(),
    { state, count, dispatch } = useTable()
  const [notice, setNotice] = useState(''),
    [confirm, ask] = useState(false)
  const summary = [
    'Cappadocia · ' + street,
    t('table.guests') + ' · ' + state.guests,
    ...entries.map(([id, n]) => n + ' × ' + byId.get(id).names[lang]),
    t('table.count', count),
    t('menu.notice'),
    t('table.noOrder'),
  ].join('\n')
  async function copy() {
    try {
      await navigator.clipboard.writeText(summary)
      setNotice('table.copied')
    } catch {
      setNotice('table.copyError')
    }
  }
  return (
    <>
      <div className="exports">
        <button className="btn primary" onClick={copy}>
          {t('table.copy')}
        </button>
        <a
          className="btn"
          href={'data:text/plain;charset=utf-8,' + encodeURIComponent(summary)}
          download="Cappadocia.txt"
        >
          {t('table.download')}
        </a>
        <button onClick={() => window.print()}>{t('table.print')}</button>
        <button onClick={() => ask(true)}>{t('table.clear')}</button>
      </div>
      <span role="status">{notice && t(notice)}</span>
      {confirm && (
        <Modal close={() => ask(false)}>
          <h2 id="modal-title">{t('table.confirm')}</h2>
          <div className="actions">
            <button className="btn" onClick={() => ask(false)}>
              {t('common.cancel')}
            </button>
            <button
              className="btn primary"
              onClick={() => {
                dispatch({ type: 'clear' })
                ask(false)
                document.getElementById('selection').focus()
              }}
            >
              {t('common.confirm')}
            </button>
          </div>
        </Modal>
      )}
      <div className="print">{summary}</div>
    </>
  )
}
export function Planner() {
  const { t, lang } = useLang(),
    { state, count, dispatch, stored } = useTable()
  const entries = Object.entries(state.items)
  const value = total(state.items)
  return (
    <section className="wrap section planner">
      <Label>{t('nav.table')}</Label>
      <h1>{t('table.title')}</h1>
      <p className="notice">
        {t('table.intro')} {t('table.noOrder')}
      </p>
      <div className="workspace">
        <div className="selection" id="selection" tabIndex="-1">
          <div className="line">
            <Guests />
            <a href="#picker" className="inline">
              {t('table.choose')} ↓
            </a>
          </div>
          <Plan entries={entries} />
          <div className="shortlist">
            <h2 className="tally" aria-live="polite">
              {t('table.count', count)}
            </h2>
            {entries.map(([id], i) => (
              <div key={id} className="line portion">
                <span>
                  {i + 1}. {byId.get(id).names[lang]}
                </span>
                <div className="step">
                  <button
                    aria-label={t('table.remove') + ' · ' + byId.get(id).names[lang]}
                    onClick={() => dispatch({ type: 'remove', id })}
                  >
                    <Icon name="minus" />
                  </button>
                  <Portion dish={byId.get(id)} />
                </div>
              </div>
            ))}
            <small>
              {value === null
                ? t('table.totalUnknown')
                : new Intl.NumberFormat(lang, { style: 'currency', currency: 'EUR' }).format(value)}{' '}
              {t(stored ? 'local' : 'storage')} {t('limits')}
            </small>
            {count > 0 && <Exports key={JSON.stringify(state)} entries={entries} />}
            <Go page="reservation" className="inline">
              {t('nav.reservation')}
              <Icon name="arrow" />
            </Go>
          </div>
        </div>
        <div id="picker">
          <a href="#selection" className="tray">
            <Icon name="table" />
            {t('table.count', count)} ↑
          </a>
          <Menu picker />
        </div>
      </div>
    </section>
  )
}
