// Thin wrapper around smplr. Only one instrument is ever loaded at a time,
// and only the note range we can actually need is fetched, to keep sample
// memory bounded instead of loading a whole instrument's range.
import { OFFSETS } from '../data/notes'

const SOUNDFONT_NAME = {
  guitar: 'acoustic_guitar_steel', // brighter and more recognizably "guitar" than the nylon voice
  // No real ukulele sample exists in smplr's General MIDI or VCSL catalogs
  // (checked both). Nylon guitar is the closest timbre — same string
  // material — shifted up an octave below to sit in uke's higher register.
  ukulele: 'acoustic_guitar_nylon',
  piano: 'acoustic_grand_piano',
}
const OCTAVE_SHIFT = { ukulele: 1 }
const FRETTED = new Set(['guitar', 'ukulele'])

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
let SoundfontFactory = null // lazily imported
let current = null // { kind, instrument }
let loadingKind = null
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

async function ensureInstrument(kind) {
  if (current && current.kind === kind) return current.instrument
  if (loadingKind === kind) return loadingPromise

  loadingKind = kind
  loadingPromise = (async () => {
    if (!SoundfontFactory) {
      const mod = await import('smplr')
      SoundfontFactory = mod.Soundfont
    }
    const context = getContext()
    const instrument = SoundfontFactory(context, {
      instrument: SOUNDFONT_NAME[kind],
      kit: 'FluidR3_GM', // lighter sample set than the default MusyngKite
      notesToLoad: { notes: RANGE },
      maxVoices: 16,
    })
    await instrument.ready
    if (current) current.instrument.stop()
    current = { kind, instrument }
    return instrument
  })()

  try {
    return await loadingPromise
  } finally {
    loadingKind = null
  }
}

// Pre-warm the instrument for an instrument switch, without playing anything.
export function preload(kind) {
  ensureInstrument(kind).catch(() => {})
}

// Play a single chord: { root, qual } at an optional offset (seconds) from now.
// A plucked-string chord without any stagger between notes reads as a flat
// block chord indistinguishable in character from piano, so fretted
// instruments always get a strum unless the caller overrides it.
export async function playChord(kind, { root, qual }, opts = {}) {
  const isFretted = FRETTED.has(kind)
  const { when = 0, strum = isFretted ? 0.025 : 0 } = opts
  resume()
  const instrument = await ensureInstrument(kind)
  const tones = OFFSETS[qual] || OFFSETS.maj
  const idx = PITCH_CLASSES.indexOf(root) > -1 ? PITCH_CLASSES.indexOf(root) : flatToSharpIndex(root)
  const base = getContext().currentTime + when
  const dur = isFretted ? 1.1 : 1.3
  const shift = OCTAVE_SHIFT[kind] || 0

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
