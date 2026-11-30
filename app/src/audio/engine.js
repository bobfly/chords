// Thin wrapper around smplr. Only one instrument is ever loaded at a time,
// and only the note range we can actually need is fetched, to keep sample
// memory bounded instead of loading a whole instrument's range.
import { OFFSETS } from '../data/notes'

const SOUNDFONT_NAME = {
  guitar: 'acoustic_guitar_steel', // brighter and more recognizably "guitar" than the nylon voice
  // No real ukulele sample exists in smplr's General MIDI or VCSL catalogs
  // (checked both). Nylon guitar is the closest timbre — same string
  // material.
  ukulele: 'acoustic_guitar_nylon',
  // No tamburica sample exists either; the steel-string guitar voice stands in.
  bugarija: 'acoustic_guitar_steel',
  piano: 'acoustic_grand_piano',
}
const FRETTED = new Set(['guitar', 'ukulele', 'bugarija'])

// Guitar always plays the real fretted shape from the chord diagram (one note
// per string, strummed low to high) on the MusyngKite steel-string set, which
// won a by-ear comparison against FluidR3 and recorded tonejs-instruments
// samples. Ukulele is still under trial: there is no real ukulele sample, so
// these options let the nylon-guitar stand-in be compared by ear. "classic"
// is the original bass note plus a close, piano-style chord.
export const UKULELE_SOUNDS = [
  { value: 'classic', label: 'A · Current' },
  { value: 'shape', label: 'B · Real shape' },
  { value: 'musyng', label: 'C · Real shape, MusyngKite' },
]
const SOUND_KEY = 'chordfiles-sound'
let ukuleleSound = 'shape'
try {
  const saved = localStorage.getItem(SOUND_KEY)
  if (UKULELE_SOUNDS.some((s) => s.value === saved)) ukuleleSound = saved
} catch { /* storage unavailable */ }

export function getUkuleleSound() { return ukuleleSound }
export function setUkuleleSound(value) {
  if (!UKULELE_SOUNDS.some((s) => s.value === value)) return
  ukuleleSound = value
  try { localStorage.setItem(SOUND_KEY, value) } catch { /* not essential */ }
}

const PITCH_CLASSES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

function noteRange(minOctave = 2, maxOctave = 6) {
  const notes = []
  for (let oct = minOctave; oct <= maxOctave; oct++) {
    for (const name of PITCH_CLASSES) notes.push(`${name}${oct}`)
  }
  return notes
}

const RANGE = noteRange()

let audioContext = null
let smplr = null // lazily imported module
let current = null // { id, instrument }
let loadingId = null
let loadingPromise = null

function getContext() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)()
  }
  return audioContext
}

export function resume() {
  const ctx = getContext()
  if (ctx.state === 'suspended') ctx.resume()
}

// Which soundfont kit each instrument uses.
function kitFor(kind) {
  if (kind === 'guitar' || kind === 'bugarija') return 'MusyngKite'
  if (kind === 'ukulele' && ukuleleSound === 'musyng') return 'MusyngKite'
  return 'FluidR3_GM' // lighter sample set
}

const playsRealShape = (kind) => kind === 'guitar' || kind === 'bugarija' || (kind === 'ukulele' && ukuleleSound !== 'classic')

async function ensureInstrument(kind) {
  const kit = kitFor(kind)
  const id = `${kind}:${kit}`
  if (current && current.id === id) return current.instrument
  if (loadingId === id) return loadingPromise

  loadingId = id
  loadingPromise = (async () => {
    if (!smplr) smplr = await import('smplr')
    const context = getContext()
    const instrument = smplr.Soundfont(context, {
      instrument: SOUNDFONT_NAME[kind],
      kit,
      notesToLoad: { notes: RANGE },
      maxVoices: 16,
    })
    await instrument.ready
    if (current) current.instrument.stop()
    current = { id, instrument }
    return instrument
  })()

  try {
    return await loadingPromise
  } finally {
    loadingId = null
  }
}

// Pre-warm the instrument for an instrument switch, without playing anything.
export function preload(kind) {
  ensureInstrument(kind).catch(() => {})
}

// The notes of the chord diagram's shape (MIDI numbers, lowest string first),
// or null when there is no stock shape for this chord.
const shapeCache = new Map()
function shapeMidi(kind, root, qual) {
  const key = `${kind}:${root}:${qual}`
  if (!shapeCache.has(key)) {
    shapeCache.set(key, import('../diagrams/frettedChords')
      .then((m) => m.findChordShape(kind, root, qual))
      .then((s) => s?.midi || null).catch(() => null))
  }
  return shapeCache.get(key)
}

const midiName = (m) => `${PITCH_CLASSES[m % 12]}${Math.floor(m / 12) - 1}`

// Play a single chord: { root, qual } at an optional offset (seconds) from now.
// A plucked-string chord without any stagger between notes reads as a flat
// block chord indistinguishable in character from piano, so fretted
// instruments always get a strum unless the caller overrides it.
export async function playChord(kind, { root, qual }, opts = {}) {
  const isFretted = FRETTED.has(kind)
  resume()
  const realShape = playsRealShape(kind)
  const [instrument, shape] = await Promise.all([
    ensureInstrument(kind),
    realShape ? shapeMidi(kind, root, qual) : null,
  ])
  const { when = 0 } = opts
  const base = getContext().currentTime + when

  if (shape && shape.length) {
    // Strum down: lowest string first, like a pick across the strings.
    const { strum = 0.028 } = opts
    shape.forEach((midi, i) => {
      instrument.start({ note: midiName(midi), time: base + strum * i, duration: 1.15, velocity: i === 0 ? 100 : 88 })
    })
    return
  }

  const { strum = isFretted ? 0.025 : 0 } = opts
  const tones = OFFSETS[qual] || OFFSETS.maj
  const idx = PITCH_CLASSES.indexOf(root) > -1 ? PITCH_CLASSES.indexOf(root) : flatToSharpIndex(root)
  const dur = isFretted ? 1.1 : 1.3
  const shift = kind === 'ukulele' ? 1 : 0 // nylon voice up an octave for uke's register

  instrument.start({ note: `${PITCH_CLASSES[idx]}${3 + shift}`, time: base, duration: dur + 0.2 })
  tones.forEach((offset, i) => {
    const toneIdx = (idx + offset) % 12
    instrument.start({ note: `${PITCH_CLASSES[toneIdx]}${4 + shift}`, time: base + strum * i, duration: dur })
  })
}

const FLAT_TO_SHARP = { Db: 'C#', Eb: 'D#', Gb: 'F#', Ab: 'G#', Bb: 'A#' }
function flatToSharpIndex(name) {
  const sharp = FLAT_TO_SHARP[name] || name
  return PITCH_CLASSES.indexOf(sharp)
}

export function stopAll() {
  if (current) current.instrument.stop()
}
