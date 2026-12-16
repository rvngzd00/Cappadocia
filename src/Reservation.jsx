import { useState, useRef } from 'react'
import { today, validate } from './model'
import { Photo } from './Photos'
import { useLang, useTable, Label, Icon, Go } from './ui'
const fields = {
  date: 'date',
  time: 'time',
  guests: 'number',
  name: 'text',
  contact: 'text',
  notes: 'textarea',
}
export default function Reservation() {
  const { t, lang } = useLang(),
    { state } = useTable()
  const [errors, setErrors] = useState({}),
    [plan, setPlan] = useState(null)
  const summary = useRef()
  const label = (key) => t(key === 'guests' ? 'table.guests' : 'reserve.' + key)
  function submit(e) {
    e.preventDefault()
    const values = Object.fromEntries(new FormData(e.target))
    const issues = validate(values)
    setErrors(issues)
    if (Object.keys(issues).length) {
      e.target.elements.namedItem(Object.keys(issues)[0]).focus()
      return
    }
    setPlan(values)
    requestAnimationFrame(() => summary.current?.focus())
  }
  return (
    <div className="wrap section split booking">
      <div>
        <Label>{t('reserve.label')}</Label>
        <h1>{t('reserve.title')}</h1>
        <p>{t('reserve.notice')}</p>
        <Go page="visit" className="inline">
          {t('nav.visit')}
          <Icon name="arrow" />
        </Go>
        <Photo id="room-table" eager />
      </div>
      {plan ? (
        <div className="summary" ref={summary} tabIndex="-1">
          <h2>{t('reserve.summary')}</h2>
          <dl>
            {Object.entries(plan)
              .filter(([, v]) => v.trim())
              .map(([k, v]) => (
                <div key={k}>
                  <dt>{label(k)}</dt>
                  <dd>
                    {k === 'date'
                      ? new Date(v + 'T12:00').toLocaleDateString(lang, { dateStyle: 'long' })
                      : v}
                  </dd>
                </div>
              ))}
          </dl>
          <button
            className="btn primary"
            onClick={() => {
              setPlan(null)
              requestAnimationFrame(() => document.querySelector('#date')?.focus())
            }}
          >
            {t('reserve.reset')}
          </button>
        </div>
      ) : (
        <form noValidate autoComplete="off" onSubmit={submit}>
          {Object.keys(errors).length > 0 && (
            <div className="errors" role="alert">
              {t('invalid')}
              <ul>
                {Object.entries(errors).map(([k, e]) => (
                  <li key={k}>
                    <a href={'#' + k}>{t(e)}</a>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {Object.entries(fields).map(([key, type]) => {
            const props = {
              name: key,
              id: key,
              'aria-invalid': !!errors[key],
              'aria-describedby': errors[key] ? key + '-error' : undefined,
            }
            return (
              <div key={key} className={'control ' + key}>
                <label htmlFor={key}>{label(key)}</label>
                {type === 'textarea' ? (
                  <textarea {...props} rows="4" />
                ) : (
                  <input
                    {...props}
                    type={type}
                    required={['date', 'time', 'guests'].includes(key)}
                    min={key === 'date' ? today() : key === 'guests' ? 1 : undefined}
                    max={key === 'guests' ? 20 : undefined}
                    defaultValue={key === 'guests' ? state.guests : undefined}
                  />
                )}
                {errors[key] && <small id={key + '-error'}>{t(errors[key])}</small>}
              </div>
            )
          })}
          <button className="btn primary">
            {t('reserve.preview')}
            <Icon name="arrow" />
          </button>
        </form>
      )}
    </div>
  )
}
