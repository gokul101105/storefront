export const SWATCH_HEX = {
  Black: '#141414',
  White: '#ffffff',
  Grey: '#9a9a9a',
  Cream: '#efe7d7',
  Beige: '#ddceb4',
  Olive: '#6b6f3c',
  Brown: '#6d4b32',
  Navy: '#20283f',
  Red: '#8f2225',
  Blue: '#2a3f7c',
  Green: '#2f6b3f',
  Maroon: '#6b1f2a',
  Orange: '#c1611a',
  Pink: '#d98ea8',
  Purple: '#5b3a74',
  Yellow: '#d9b02a',
}

// The admin's "add colour" form starts every new variant's colour picker at
// this exact value, so a variant saved without an admin deliberately
// touching the picker carries this hex no matter its real colour name. Treat
// it as "no custom swatch set" (fall back to the name-based map above)
// unless the colour genuinely is Black.
const UNSET_VARIANT_HEX = '#141414'

export function swatchColor(c) {
  const hex = c?.hex
  const looksUnset = hex && hex.toLowerCase() === UNSET_VARIANT_HEX && c?.name?.toLowerCase() !== 'black'
  if (hex && !looksUnset) return hex
  return SWATCH_HEX[c?.name] ?? hex ?? '#ccc'
}
