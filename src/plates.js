export const tableSizes = '(max-width:740px) 155px, 190px'
export const plateWidths = { '-small': 144, '-medium': 280, '': 360 }
export const plateSources = (id) =>
  Object.entries(plateWidths)
    .map(([suffix, width]) => '/feast/' + id + suffix + '.webp ' + width + 'w')
    .join(', ')
