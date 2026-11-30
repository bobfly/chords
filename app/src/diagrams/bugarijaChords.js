// "How to play" shapes for the bugarija, the small 4-string Croatian
// tamburica used for rhythm in tamburica orchestras. Two tunings are in
// use (E and D); only the E tuning is implemented here. Its open strings
// are already an E major triad (E-G#-B-E, low to high), so unlike guitar/
// ukulele there's no chord database to look up: every shape here is worked
// out by trying each way of laying the chord's own notes across the four
// strings and keeping the one that stays lowest on the neck.
import { OFFSETS } from '../data/notes'

export const BUGARIJA_STRINGS = 4
// Open-string pitch classes, lowest string first (C=0 ... B=11).
const TUNING = [4, 8, 11, 4] // E - G# - B - E
// Open-string MIDI notes, same order, used to play the real strummed shape.
const OPEN_MIDI = [52, 56, 59, 64] // E3 - G#3 - B3 - E4

// A single-position shape puts one finger per string, so the span is how
// far apart the lowest and highest fretted fingers sit — not a stretch any
// real guitarist would blink at. Capping it at 5 (rather than the tighter,
// barre-friendly span chords-db shapes usually have) is what keeps every
// chord reachable at or below the 8th fret instead of being pushed past it
// by always chasing the single tightest-looking grip.
const MAX_SPAN = 5

function permutations(arr) {
  if (arr.length <= 1) return [arr]
  const out = []
  for (let i = 0; i < arr.length; i++) {
    const rest = [...arr.slice(0, i), ...arr.slice(i + 1)]
    for (const p of permutations(rest)) out.push([arr[i], ...p])
  }
  return out
}

const fretFor = (openPitch, targetPitch) => (((targetPitch - openPitch) % 12) + 12) % 12

// Lowest position wins first — nobody wants to be told to barre the 11th
// fret when a comfortable open-ish shape exists down by the nut. A tighter
// grip and the root on the bottom string are only tiebreakers.
function isBetter(a, b) {
  if (a.base !== b.base) return a.base < b.base
  if (a.span !== b.span) return a.span < b.span
  return a.rootInBass && !b.rootInBass
}

// Finds the best way to play `root`+`qual` on the bugarija. Returns the
// same shape shape chords-db uses for guitar/ukulele ({frets, fingers,
// baseFret, barres, midi}), so it can go through the existing renderer.
export function findBugarijaShape(root, qual) {
  const offsets = OFFSETS[qual] || OFFSETS.maj
  const tones = offsets.map((o) => (root + o) % 12) // root first
  // Only 4 strings: a triad doubles the root (as the open strings already
  // do); a 7th chord uses one string per tone.
  const assignment = tones.length < BUGARIJA_STRINGS
    ? [...tones, ...Array(BUGARIJA_STRINGS - tones.length).fill(tones[0])]
    : tones.slice(0, BUGARIJA_STRINGS)

  let best = null
  for (const perm of permutations(assignment)) {
    const frets = perm.map((tone, i) => fretFor(TUNING[i], tone))
    const fretted = frets.filter((f) => f !== 0)
    const span = fretted.length ? Math.max(...fretted) - Math.min(...fretted) : 0
    if (span > MAX_SPAN) continue
    const candidate = {
      frets,
      span,
      base: fretted.length ? Math.min(...fretted) : 0,
      rootInBass: perm[0] === tones[0], // lowest string carries the root
    }
    if (!best || isBetter(candidate, best)) best = candidate
  }
  if (!best) return null

  const baseFret = best.base || 1
  const relFrets = best.frets.map((f) => (f === 0 ? 0 : f - baseFret + 1))
  const midi = best.frets.map((f, i) => OPEN_MIDI[i] + f)
  // How many frets wide the diagram needs to be to show every marker.
  const fretsShown = Math.max(4, ...relFrets)
  return { frets: relFrets, fingers: relFrets.map(() => 0), baseFret, barres: [], midi, fretsShown }
}
