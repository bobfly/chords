// Progressions deck: traced from the physical chord_files "Progressions" card.
import { chordName, spell, secondaryDominantOf, canTonicize } from './notes'

export const MAIN = [
  { id: 'I', deg: 0, qual: 'maj', roman: 'I' },
  { id: 'vi', deg: 9, qual: 'min', roman: 'vi' },
  { id: 'IV', deg: 5, qual: 'maj', roman: 'IV' },
  { id: 'ii', deg: 2, qual: 'min', roman: 'ii' },
  { id: 'V', deg: 7, qual: 'maj', roman: 'V' },
  { id: 'iii', deg: 4, qual: 'min', roman: 'iii' },
]
export const MAIN_INDEX = Object.fromEntries(MAIN.map((m, i) => [m.id, i]))

export const MODAL = [
  { id: 'bIII', deg: 3, qual: 'maj', roman: 'bIII', pair: 'I' },
  { id: 'bVI', deg: 8, qual: 'maj', roman: 'bVI', pair: 'IV' },
  { id: 'iv', deg: 5, qual: 'min', roman: 'iv', pair: 'ii' },
  { id: 'bVII', deg: 10, qual: 'maj', roman: 'bVII', pair: 'V' },
]

// Modal chords that can take their own secondary dominant: iv shares IV's
// root, so V7/iv would just be the V7/IV box again — it's excluded, not
// forgotten.
export const MODAL_DOM = MODAL.filter((m) => canTonicize(m.qual) && !MAIN.some((main) => main.deg === m.deg))

// Traced from the card's own "EXAMPLE IN C" panel.
export const EXAMPLES = [
  { label: 'Main chords only', seq: [
    { col: 'main', id: 'vi' }, { col: 'main', id: 'IV' }, { col: 'main', id: 'V' }, { col: 'main', id: 'I' },
  ] },
  { label: 'Add secondary dominant', seq: [
    { col: 'main', id: 'I' }, { col: 'dom', id: 'IV' }, { col: 'main', id: 'IV' }, { col: 'main', id: 'V' },
  ] },
  { label: 'Add modal interchange', seq: [
    { col: 'main', id: 'IV' }, { col: 'main', id: 'V' }, { col: 'modal', id: 'bVII' }, { col: 'main', id: 'I' },
  ] },
  { label: 'Add sec. dominant + modal interchange', seq: [
    { col: 'main', id: 'I' }, { col: 'dom', id: 'IV' }, { col: 'main', id: 'IV' }, { col: 'modal', id: 'bVI' },
  ] },
]

export function secDomFor(key, main) {
  return secondaryDominantOf(key, main.deg)
}

// Resolve a {col, id} reference to a sounding chord, for the given key.
export function resolveChord(key, col, id) {
  if (col === 'modal') {
    const m = MODAL.find((x) => x.id === id)
    return { root: spell(key, m.deg, { forceFlat: m.roman.startsWith('b') }), qual: m.qual, roman: m.roman, col }
  }
  if (col === 'domModal') {
    const m = MODAL.find((x) => x.id === id)
    const sd = secondaryDominantOf(key, m.deg)
    return { root: sd.root, qual: sd.qual, roman: `V7/${m.roman}`, col }
  }
  const m = MAIN[MAIN_INDEX[id]]
  if (col === 'dom') {
    const sd = secDomFor(key, m)
    return { root: sd.root, qual: sd.qual, roman: `V7/${m.roman}`, col }
  }
  return { root: spell(key, m.deg), qual: m.qual, roman: m.roman, col }
}

export function chordLabel(root, qual) {
  return chordName(root, qual)
}
