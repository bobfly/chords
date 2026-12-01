// Progressions II deck: the chord_files "Progressions" card, guitar edition
// with vii. Laid out on a 7-column grid like the card: each secondary
// dominant sits above its target, each borrowed chord under a main chord.
//
// Theory behind it (examples in C):
// - Main chords are the 7 diatonic chords of the major scale. Each has an
//   optional diatonic seventh (the next scale third on top), which colours the
//   chord without changing its function: Cmaj7 Am7 Fmaj7 Dm7 G7 Em7 Bm7b5.
// - Modal interchange borrows 5 chords from the parallel (natural) minor, with
//   their own diatonic sevenths: Ebmaj7 Abmaj7 Fm7 Bb7 Dm7b5. They connect
//   through the primary chords I, IV and V in both directions.
// - Secondary dominants are V7 of each main chord except vii (a diminished
//   chord can't be tonicized). They are always sevenths: the b7 is what makes
//   C7 a V7/IV rather than I. Each resolves only to its own target.
import { chordName, spell as spellNote, canTonicize, secondaryDominantOf } from './notes'

export const MAIN = [
  { id: 'I', deg: 0, qual: 'maj', qual7: 'maj7', roman: 'I', col: 1 },
  { id: 'vi', deg: 9, qual: 'min', qual7: 'min7', roman: 'vi', col: 2 },
  { id: 'IV', deg: 5, qual: 'maj', qual7: 'maj7', roman: 'IV', col: 3 },
  { id: 'ii', deg: 2, qual: 'min', qual7: 'min7', roman: 'ii', col: 4 },
  { id: 'V', deg: 7, qual: 'maj', qual7: 'dom7', roman: 'V', col: 5 },
  { id: 'iii', deg: 4, qual: 'min', qual7: 'min7', roman: 'iii', col: 6 },
  { id: 'vii', deg: 11, qual: 'dim', qual7: 'm7b5', roman: 'vii°', col: 7 },
]
export const MAIN_INDEX = Object.fromEntries(MAIN.map((m, i) => [m.id, i]))

// One secondary dominant per main chord except vii (a diminished chord
// can't be tonicized), in the same column.
export const DOM = MAIN.filter((m) => canTonicize(m.qual))

export const MODAL = [
  { id: 'bIII', deg: 3, qual: 'maj', qual7: 'maj7', roman: 'bIII', col: 1 },
  { id: 'bVI', deg: 8, qual: 'maj', qual7: 'maj7', roman: 'bVI', col: 3 },
  { id: 'iv', deg: 5, qual: 'min', qual7: 'min7', roman: 'iv', col: 4 },
  { id: 'bVII', deg: 10, qual: 'maj', qual7: 'dom7', roman: 'bVII', col: 5 },
  { id: 'iidim', deg: 2, qual: 'dim', qual7: 'm7b5', roman: 'ii°', col: 7 },
]

// Modal chords that can take their own secondary dominant: iidim is
// diminished, and iv shares IV's root (V7/iv would just be V7/IV again) —
// that leaves bIII, bVI and bVII.
export const MODAL_DOM = MODAL.filter((m) => canTonicize(m.qual) && !MAIN.some((main) => main.deg === m.deg))

// Note spelling (see spell() in notes.js): sharp-key chords get sharp names,
// so A major reads F#m7, not Gbm7. The borrowed bIII, bVI and bVII are flat
// by definition and always use flats (Bb in D major).
function spell(key, deg, forceFlat = false) {
  return spellNote(key, deg, { forceFlat })
}

// Main chords that lead into, and receive from, the modal interchange row.
export const GATEWAYS = ['I', 'IV', 'V']

// Same worked examples as printed on the card ("EXAMPLE IN C").
export const EXAMPLES = [
  { seq: [{ col: 'main', id: 'vi' }, { col: 'main', id: 'IV' }, { col: 'main', id: 'V' }, { col: 'main', id: 'I' }] },
  { seq: [{ col: 'main', id: 'I' }, { col: 'dom', id: 'IV' }, { col: 'main', id: 'IV' }, { col: 'main', id: 'V' }] },
  { seq: [{ col: 'main', id: 'IV' }, { col: 'main', id: 'V' }, { col: 'modal', id: 'bVII' }, { col: 'main', id: 'I' }] },
  { seq: [{ col: 'main', id: 'I' }, { col: 'dom', id: 'IV' }, { col: 'main', id: 'IV' }, { col: 'modal', id: 'bVI' }] },
]

// Resolve a {col, id} reference to a sounding chord in `key`. `sevenths`
// picks the diatonic seventh for main and modal chords; secondary dominants
// are always dominant sevenths.
export function resolveChord(key, col, id, sevenths = false) {
  if (col === 'dom') {
    const target = MAIN[MAIN_INDEX[id]]
    const { root, qual } = secondaryDominantOf(key, target.deg)
    return { root, qual, label: chordName(root, qual), roman: `V7/${target.roman}`, col }
  }
  if (col === 'domModal') {
    const target = MODAL.find((x) => x.id === id)
    const { root, qual } = secondaryDominantOf(key, target.deg)
    return { root, qual, label: chordName(root, qual), roman: `V7/${target.roman}`, col }
  }
  const list = col === 'modal' ? MODAL : MAIN
  const item = list.find((x) => x.id === id)
  const root = spell(key, item.deg, item.roman.startsWith('b'))
  const qual = sevenths ? item.qual7 : item.qual
  return { root, qual, label: chordName(root, qual), roman: item.roman, col }
}
