// Progressions deck: traced from the physical chord_files "Progressions" card.
import { NOTES_FLAT, chordName, noteAt } from './notes'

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
  return { root: noteAt(NOTES_FLAT, key, (main.deg + 7) % 12), qual: 'dom7' }
}

// Resolve a {col, id} reference to a sounding chord, for the given key.
export function resolveChord(key, col, id) {
  if (col === 'modal') {
    const m = MODAL.find((x) => x.id === id)
    return { root: noteAt(NOTES_FLAT, key, m.deg), qual: m.qual, roman: m.roman, col }
  }
  const m = MAIN[MAIN_INDEX[id]]
  if (col === 'dom') {
    const sd = secDomFor(key, m)
    return { root: sd.root, qual: 'dom7', roman: `V7/${m.roman}`, col }
  }
  return { root: noteAt(NOTES_FLAT, key, m.deg), qual: m.qual, roman: m.roman, col }
}

export function chordLabel(root, qual) {
  return chordName(root, qual)
}
