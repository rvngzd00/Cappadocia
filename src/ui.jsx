import { createContext, useContext, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { pathFor } from './model'
import { address, instagram } from '../Cappadocia_Premium_Website_Package_V1/05_content/restaurant.json'
export const street = address.value.split(',').slice(0, 2).join(', ')
export const maps =
  'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(address.value)
export { instagram }
export const Locale = createContext(null)
export const Table = createContext(null)
export const useLang = () => useContext(Locale)
export const useTable = () => useContext(Table)
export function Go({ page, children, ...rest }) {
  const { lang, t } = useLang()
  return (
    <Link to={pathFor(lang, page)} {...rest}>
      {children || t('nav.' + page)}
    </Link>
  )
}
const paths = {
  zoom: 'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6',
  instagram:
    'M8 3H16Q21 3 21 8V16Q21 21 16 21H8Q3 21 3 16V8Q3 3 8 3M16 12A4 4 0 1 1 8 12A4 4 0 1 1 16 12M17 7h.2',
  arrow: 'M3 12h17m-7-7 7 7-7 7',
  up: 'M5 19 19 5M6 5h13v13',
  pin: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  down: 'm6 9 6 6 6-6',
  globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M2 12h20M12 2c-6 5-6 15 0 20 6-5 6-15 0-20',
  plus: 'M4 12h16M12 4v16',
  minus: 'M4 12h16',
  open: 'M2 6h20M2 12h20M2 18h20',
  close: 'M5 5l14 14M5 19 19 5',
  search: 'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0m-2 6 6 6',
  table: 'M2 18h20M4 15a8 8 0 0 1 16 0ZM12 7V4m-2 0h4',
}
export function Icon({ name }) {
  return (
    <svg
      aria-hidden="true"
      className={'icon ' + name}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  )
}
export function Mark() {
  return (
    <svg className="mark" aria-hidden="true" viewBox="-12 -12 24 24" fill="currentColor">
      {[0, 90, 180, 270].map((n) => (
        <path
          key={n}
          transform={'rotate(' + n + ')'}
          d="M0 -12 3.2 -6 0 -2 -3.2 -6ZM8.5 -8.5 7 -3 2 -2 3 -7Z"
        />
      ))}
    </svg>
  )
}
export function Label({ children }) {
  return (
    <div className="label">
      <Mark />
      {children}
    </div>
  )
}
export function Guests() {
  const { t } = useLang(),
    {
      state: { guests },
      dispatch,
    } = useTable()
  return (
    <div className="step guests">
      <button
        disabled={guests === 1}
        aria-label={t('less')}
        onClick={() => dispatch({ type: 'guests', n: guests - 1 })}
      >
        <Icon name="minus" />
      </button>
      <output>
        {t('table.guests')} · {guests}
      </output>
      <button
        disabled={guests === 12}
        aria-label={t('more')}
        onClick={() => dispatch({ type: 'guests', n: guests + 1 })}
      >
        <Icon name="plus" />
      </button>
    </div>
  )
}
export function Modal({ close, children, large }) {
  const ref = useRef()
  useEffect(() => {
    const node = ref.current,
      origin = document.activeElement
    node.showModal()
    return () => {
      node.close()
      origin?.focus({ preventScroll: true })
    }
  }, [])
  const { t } = useLang()
  return (
    <dialog
      className={large ? 'large' : ''}
      ref={ref}
      aria-labelledby="modal-title"
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="modal">
        <button className="x" onClick={close} aria-label={t('common.close')}>
          <Icon name="close" />
        </button>
        {children}
      </div>
    </dialog>
  )
}
