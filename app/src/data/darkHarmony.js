// Harmonic Minor deck (internal id "darkharmony"): traced from the physical
// chord_files "Dark Harmony" card.
import { NOTES_FLAT, NOTES_SHARP, chordName, dualNote, spell, canTonicize, secondaryDominantOf } from './notes'

export const MAIN = [
  { id: 'i', deg: 0, qual: 'min', roman: 'i' },
  { id: 'bIII', deg: 3, qual: 'aug', roman: 'bIII' },
  { id: 'iv', deg: 5, qual: 'min', roman: 'iv' },
  { id: 'bVI', deg: 8, qual: 'maj', roman: 'bVI' },
  { id: 'v', deg: 7, qual: 'dom7', roman: 'v' },
  { id: 'vii', deg: 11, qual: 'dim', roman: '#vii' },
  { id: 'ii', deg: 2, qual: 'dim', roman: 'ii' },
]
export const MAIN_INDEX = Object.fromEntries(MAIN.map((m, i) => [m.id, i]))

// One symmetric diminished-7th chord, shown in its four enharmonic spellings.
export const SEC_DIM_V = { roots: [6, 9, 0, 3], targets: ['v'] }
export const SEC_DIM_IVVI = { roots: [10, 1, 4, 7], targets: ['iv', 'bVI'] }
export const NEAPOLITAN = { deg: 1, qual: 'maj', roman: 'bII' }

// Main chords that take their own secondary dominant: #vii and ii are
// diminished and can't be tonicized; i is excluded too, since its applied
// dominant would just be the v chord already on the card (the harmonic
// minor's raised 7th makes v the key's own dominant seventh).
export const SEC_DOM = MAIN.filter((m) => canTonicize(m.qual) && m.id !== 'i')

// Traced from the card's own "EXAMPLE IN A MINOR" panel.
export const EXAMPLES = [
  { label: 'Main chords only', seq: [
    { kind: 'main', id: 'i' }, { kind: 'main', id: 'vii' }, { kind: 'main', id: 'bVI' }, { kind: 'main', id: 'v' },
  ] },
  { label: 'Add secondary diminished', seq: [
    { kind: 'main', id: 'iv' }, { kind: 'main', id: 'v' }, { kind: 'main', id: 'i' }, { kind: 'seciv', index: 2 },
  ] },
  { label: 'Add Neapolitan chord', seq: [
    { kind: 'main', id: 'i' }, { kind: 'main', id: 'iv' }, { kind: 'neapolitan' }, { kind: 'main', id: 'v' },
  ] },
  { label: 'Add Neapolitan + secondary diminished', seq: [
    { kind: 'main', id: 'i' }, { kind: 'neapolitan' }, { kind: 'secv', index: 0 }, { kind: 'main', id: 'v' },
  ] },
]

export function mainNoteName(key, deg, roman) {
  // The raised 7th (#vii) is a chromatic alteration named by its own sharp,
  // always — not a key-spelling choice like the rest of the scale degrees.
  if (roman === '#vii') return NOTES_SHARP[(key + deg) % 12]
  return spell(key, deg, { minor: true })
}

export function resolveChord(key, ref) {
  if (ref.kind === 'main') {
    const m = MAIN[MAIN_INDEX[ref.id]]
    const n = mainNoteName(key, m.deg, m.roman)
    return { root: n, qual: m.qual, label: chordName(n, m.qual), roman: m.roman }
  }
  if (ref.kind === 'neapolitan') {
    const n = NOTES_FLAT[(key + NEAPOLITAN.deg) % 12]
    return { root: n, qual: 'maj', label: chordName(n, 'maj'), roman: 'bII' }
  }
  if (ref.kind === 'secdom') {
    const m = MAIN[MAIN_INDEX[ref.id]]
    const { root, qual } = secondaryDominantOf(key, m.deg, { minor: true })
    return { root, qual, label: chordName(root, qual), roman: `V7/${m.roman}` }
  }
  const group = ref.kind === 'secv' ? SEC_DIM_V : SEC_DIM_IVVI
  const deg = group.roots[ref.index]
  const dn = dualNote(key, deg)
  return { root: dn.sharp, qual: 'dim7', label: `${dn.display}°7`, roman: `dim7 → ${group.targets.join(', ')}` }
}
