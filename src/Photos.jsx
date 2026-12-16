import { useState } from 'react'
import images from 'virtual:approved-photos'
import { useLang } from './ui'
const references = __REFERENCES__
const labels = {
  'room-wide': 'common.photoAltRoom',
  'room-table': 'common.photoAltTable',
  'grill-plate': 'common.photoAltGrill',
  spices: 'photo.spices',
  dessert: 'common.photoAltDessert',
}
export function Photo({
  id,
  sizes = '(max-width:740px) 100vw,55vw',
  eager = false,
  decorative = false,
  onFail,
}) {
  const { t } = useLang()
  const [failed, fail] = useState(false)
  const local = __MEDIA__[id]
  const url = references[id]
  if (failed) return null
  const src = local ? images[local.src] : url + '?format=1000w'
  const variants = local
    ? [
        ...local.variants.map((path) => images[path] + ' ' + path.match(/-(\d+)\.webp$/)[1] + 'w'),
        src + ' ' + local.width + 'w',
      ]
    : (decorative ? [100, 300, 500, 750, 1000] : [500, 750, 1000, 1500]).map(
        (w) => url + '?format=' + w + 'w ' + w + 'w',
      )
  return (
    <img
      width="1500"
      height="1000"
      referrerPolicy="no-referrer"
      src={src}
      srcSet={variants.join(', ')}
      sizes={sizes}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : 'low'}
      alt={decorative ? '' : t(labels[id])}
      onError={() => {
        fail(true)
        onFail?.()
      }}
    />
  )
}
