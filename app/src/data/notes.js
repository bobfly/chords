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

export function dualNote(key, deg) {
  const idx = (key + deg) % 12
  const sharp = NOTES_SHARP[idx]
  const flat = NOTES_FLAT[idx]
  return { sharp, flat, same: sharp === flat, display: sharp === flat ? sharp : `${sharp}/${flat}` }
}
