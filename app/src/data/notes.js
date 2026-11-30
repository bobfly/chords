// Shared pitch-class utilities used by both decks.

export const NOTES_FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
export const NOTES_SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

export function pitchIndex(name) {
  const i = NOTES_SHARP.indexOf(name)
  return i > -1 ? i : NOTES_FLAT.indexOf(name)
}

// Triad/seventh-chord tone offsets in semitones from the root, by quality.
export const OFFSETS = {
  maj: [0, 4, 7],
  min: [0, 3, 7],
  dom7: [0, 4, 7, 10],
  aug: [0, 4, 8],
  dim: [0, 3, 6],
  dim7: [0, 3, 6, 9],
  maj7: [0, 4, 7, 11],
  min7: [0, 3, 7, 10],
  m7b5: [0, 3, 6, 10], // half-diminished
}

export function chordName(root, qual) {
  switch (qual) {
    case 'maj': return root
    case 'min': return root + 'm'
    case 'dom7': return root + '7'
    case 'aug': return root + '+'
    case 'dim': return root + '°'
    case 'dim7': return root + '°7'
    case 'maj7': return root + 'maj7'
    case 'min7': return root + 'm7'
    case 'm7b5': return root + 'm7b5'
    default: return root
  }
}

export function noteAt(notesArr, key, deg) {
  return notesArr[(key + deg) % 12]
}

// Keys conventionally spelled with sharps (the rest use flats; C/Am have no
// accidentals either way, so they're left out and fall through to flats).
// Major: G D A E B F#. Minor: the relative minor of each of those (Em Bm
// F#m C#m G#m) — D#/Eb minor, the one 6-accidental minor key, is left as
// flat, same tie-breaker as Db over C# below.
export const SHARP_MAJOR_KEYS = new Set([7, 2, 9, 4, 11, 6])
export const SHARP_MINOR_KEYS = new Set([4, 11, 6, 1, 8])

// Picks the sharp or flat spelling of the scale degree `deg` above `key`,
// following that sharp-key/flat-key convention — guitarists read sharp-key
// chords with sharps and flat-key chords with flats, same as everyone else.
// `forceFlat` is for scale degrees that are always written with a flat
// regardless of key, such as modal interchange's bIII/bVI/bVII or a
// Neapolitan bII: those are chromatic alterations *named* by the flat they
// carry, not an arbitrary spelling choice.
export function spell(key, deg, { minor = false, forceFlat = false } = {}) {
  const sharpKeys = minor ? SHARP_MINOR_KEYS : SHARP_MAJOR_KEYS
  const names = !forceFlat && sharpKeys.has(key) ? NOTES_SHARP : NOTES_FLAT
  return names[(key + deg) % 12]
}

// A diminished chord has no stable tonic triad to resolve to, so it's the
// one quality that never gets (or acts as) a secondary dominant.
const UNTONICIZABLE = new Set(['dim', 'dim7', 'm7b5'])
export function canTonicize(qual) {
  return !UNTONICIZABLE.has(qual)
}

// A secondary dominant always sits a perfect fifth above — one step
// clockwise on the circle of fifths from — the chord it tonicizes, and is
// always spelled as a dominant seventh. `opts` passes through to spell()
// (e.g. { minor: true } for a minor-key target).
export function secondaryDominantOf(key, targetDeg, opts) {
  return { root: spell(key, (targetDeg + 7) % 12, opts), qual: 'dom7' }
}

export function dualNote(key, deg) {
  const idx = (key + deg) % 12
  const sharp = NOTES_SHARP[idx]
  const flat = NOTES_FLAT[idx]
  return { sharp, flat, same: sharp === flat, display: sharp === flat ? sharp : `${sharp}/${flat}` }
}
