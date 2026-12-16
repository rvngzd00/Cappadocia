import { useState } from 'react'
import { Go, Label, Icon, street, maps, instagram, useLang, Modal, Guests } from './ui'
import { Menu, Plate } from './Dining'
import { Photo } from './Photos'

const chapters = [
  ['grill-plate', 'grill', 'hero', 'menu', 'hero.menu'],
  ['room-wide', 'room', 'room', 'room', 'hero.room'],
  ['dessert', 'dessert', 'sweet', 'menu', 'sweet.cta'],
]
function depth(e) {
  if (
    e.pointerType !== 'mouse' ||
    !matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)').matches
  )
    return
  const node = e.currentTarget,
    rect = node.getBoundingClientRect()
  const x = (2 * (e.clientX - rect.left)) / rect.width - 1,
    y = (2 * (e.clientY - rect.top)) / rect.height - 1
  const norm = Math.max(1, Math.hypot(x, y))
  node.style.setProperty('--x', x / norm)
  node.style.setProperty('--y', y / norm)
}
function Arrival() {
  const { t } = useLang()
  const [index, select] = useState(0),
    [missing, setMissing] = useState([])

  const available = chapters.filter(([photo]) => !missing.includes(photo))
  const current = available.includes(chapters[index]) ? chapters[index] : (available[0] ?? chapters[0])
  const [id, key, prefix, to, cta] = current
  const hero = available.length ? id : null
  return (
    <section
      className={'hero ' + (key === 'room' ? 'inside-scene' : key)}
      onPointerMove={depth}
      onPointerLeave={(e) => e.currentTarget.removeAttribute('style')}
    >
      <div className={'backdrop' + (index ? ' changed' : '')} key={hero}>
        {hero ? (
          <Photo id={hero} onFail={() => setMissing((v) => [...v, hero])} eager sizes="100vw" />
        ) : (
          <Plate id="adana" />
        )}
      </div>
      <div className="wrap scene">
        <div className="invitation">
          <a href={maps} className="address">
            <Icon name="pin" />
            {street}
          </a>
          <div key={id} className="headline" aria-live="polite">
            <h1>
              {t(prefix + '.line')} <em>{t(prefix + '.accent')}</em>
            </h1>
            <p>{t(prefix + '.copy')}</p>
          </div>
          <div className="actions">
            <Go className="btn primary" page={to + (key === 'dessert' ? '?category=dessert' : '')}>
              {t(cta)}
              <Icon name="arrow" />
            </Go>
            <Go className="btn outline" page="table">
              <Icon name="table" />
              {t('hero.feast')}
            </Go>
          </div>
        </div>
        <div className="console">
          <a href="#discover" className="discover" aria-label={t('hero.scroll')}>
            <Icon name="arrow" />
            <span>{t('hero.scroll')}</span>
          </a>
          {!hero && <span>{t('illustration')}</span>}
          {available.length > 1 && (
            <div className="chapters" role="group" aria-label={t('hero.views')}>
              <span className="chapter-name">
                0{chapters.indexOf(current) + 1} <i /> {t('scene.' + key)}
              </span>
              {chapters.map(
                ([photo, name], i) =>
                  !missing.includes(photo) && (
                    <button
                      aria-label={t('scene.' + name)}
                      key={photo}
                      aria-pressed={photo === hero}
                      onClick={() => select(i)}
                    >
                      <Photo
                        id={photo}
                        sizes="90px"
                        decorative
                        onFail={() => setMissing((v) => [...v, photo])}
                      />
                    </button>
                  ),
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
const points = [
  ['stairs', 29, 46],
  ['pendant', 53, 14],
  ['upper', 69, 32],
  ['ceiling', 65, 9],
  ['banquette', 35, 41],
  ['wood', 59, 53],
]
export function Room({ preview = false }) {
  const { t } = useLang(),
    [active, select] = useState(1),
    [zoom, setZoom] = useState(false),
    [failed, setFailed] = useState(false)
  const photo = active < 3 ? 'room-wide' : 'room-table'
  const Heading = preview ? 'h2' : 'h1'
  function stage(large) {
    return (
      <div className="stage">
        <Photo
          key={photo}
          id={photo}
          eager={large || !preview}
          sizes={large ? '100vw' : '(max-width:900px) 100vw,62vw'}
          onFail={() => {
            setFailed(true)
            setZoom(false)
          }}
        />
        {points.map(
          ([key, x, y], i) =>
            Math.floor(i / 3) === Math.floor(active / 3) && (
              <button
                key={key}
                className="spot"
                style={{ left: x + '%', '--spot': y + '%' }}
                aria-label={'0' + (i + 1) + ' · ' + t('room.' + key)}
                aria-pressed={i === active}
                onClick={() => select(i)}
              >
                <span>0{i + 1}</span>
              </button>
            ),
        )}
        {!large && (
          <button className="zoom" aria-label={t('room.zoom')} onClick={() => setZoom(true)}>
            <Icon name="zoom" />
          </button>
        )}
      </div>
    )
  }
  return (
    <section className="room section">
      <div className="wrap room-grid">
        <div className="room-intro">
          <Label>{t('nav.room')}</Label>
          <Heading>{t('room.title')}</Heading>
          <p>{t(failed ? 'room.photoUnavailable' : 'room.intro')}</p>
        </div>
        {!failed && (
          <div className="views">
            {stage(false)}
            <div className="switch">
              {['wide', 'table'].map((key, i) => (
                <button
                  key={key}
                  onClick={() => select(i * 3)}
                  aria-pressed={Math.floor(active / 3) === i}
                >
                  {t('room.' + key)}
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="facts">
          <div className="landmarks" role="group" aria-label={t('room.index')}>
            {points.map(([key], i) => (
              <button key={key} aria-pressed={active === i} onClick={() => select(i)}>
                <span>0{i + 1}</span>
                {t('room.' + key)}
                <Icon name="arrow" />
              </button>
            ))}
          </div>
          <div className="annotation" aria-live="polite">
            <p key={active}>{t('room.' + points[active][0] + 'Text')}</p>
          </div>
          <Go className="inline" page={preview ? 'room' : 'visit'}>
            {t(preview ? 'hero.room' : 'hero.visit')}
            <Icon name="arrow" />
          </Go>
        </div>
        {zoom && (
          <Modal close={() => setZoom(false)} large>
            {stage(true)}
            <h2 id="modal-title">{t('room.' + points[active][0])}</h2>
            <p aria-live="polite">{t('room.' + points[active][0] + 'Text')}</p>
          </Modal>
        )}
      </div>
    </section>
  )
}
export function Visit({ preview = false }) {
  const { t } = useLang()
  const Heading = preview ? 'h2' : 'h1'
  return (
    <section className="visit wrap section split">
      <div className="visit-photo">
        <Photo id="room-table" eager={!preview} />
        <a href={maps}>
          <Icon name="pin" />
          {street}
          <Icon name="up" />
        </a>
      </div>
      <div>
        <Label>{t('nav.visit')}</Label>
        <Heading>{t('visit.title')}</Heading>
        <dl>
          <div>
            <dt>{t('visit.address')}</dt>
            <dd>{street}, LV-1050</dd>
          </div>
          <div>
            <dt>{t('visit.phoneSource')}</dt>
            <dd>+371 20 757 665</dd>
          </div>
          <div>
            <dt>{t('visit.hours')}</dt>
            <dd>{t('visit.hoursInfo')}</dd>
          </div>
        </dl>
        <small>{t('visit.pending')}</small>
        <div className="actions">
          <a className="btn primary" href={maps}>
            {t('visit.directions')}
            <Icon name="up" />
          </a>
          <a className="inline" href={instagram}>
            <Icon name="instagram" />
            Instagram
          </a>
        </div>
        <Go className="inline" page="reservation">
          {t('reserve.label')}
          <Icon name="arrow" />
        </Go>
      </div>
    </section>
  )
}
function Intro({ story = false }) {
  const { t } = useLang(),
    Heading = story ? 'h1' : 'h2'
  return (
    <section id="discover" className="intro wrap section split">
      <div>
        <Label>{t(story ? 'story.label' : 'intro.label')}</Label>
        <Heading>
          {t('intro.title')} <em>{t('intro.second')}</em>
        </Heading>
        <p>{t('intro.body')}</p>
        {story && <p>{t('story.detail')}</p>}
        <Go className="inline" page={story ? 'room' : 'story'}>
          {t(story ? 'hero.room' : 'nav.story')}
          <Icon name="arrow" />
        </Go>
      </div>
      <div className="duo">
        <Photo id="room-table" eager={story} />
        <Photo id="spices" sizes="28vw" eager={story} />
      </div>
    </section>
  )
}
export function Story() {
  const { t } = useLang()
  return (
    <>
      <Intro story />
      <section className="sweet-end">
        <div className="wrap split section">
          <Photo id="dessert" />
          <div>
            <Label>{t('scene.dessert')}</Label>
            <h2>{t('story.end')}</h2>
            <p>{t('sweet.copy')}</p>
            <Go page="menu?category=dessert" className="inline">
              {t('sweet.cta')}
              <Icon name="arrow" />
            </Go>
          </div>
        </div>
      </section>
      <Visit preview />
    </>
  )
}
export function Home() {
  const { t } = useLang()
  return (
    <>
      <Arrival />
      <Intro />
      <section className="preview-menu" id="preview-menu">
        <Menu preview />
      </section>
      <Room preview />
      <section className="teaser">
        <div className="wrap split section">
          <div className="spread" aria-hidden="true">
            {['coban', 'urfa', 'humus', 'tea', 'baklava'].map((id) => (
              <Plate key={id} id={id} />
            ))}
          </div>
          <div>
            <Label>{t('nav.table')}</Label>
            <h2>{t('table.title')}</h2>
            <p>{t('table.intro')}</p>
            <div className="actions">
              <Guests />
              <Go className="btn primary" page="table">
                {t('hero.feast')}
                <Icon name="arrow" />
              </Go>
            </div>
            <small>{t('illustration')}</small>
          </div>
        </div>
      </section>
      <Visit preview />
    </>
  )
}
