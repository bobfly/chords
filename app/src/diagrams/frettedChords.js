// "How to play" diagrams for fretted instruments: fret-position data from
// chords-db, rendered as SVG via svguitar. Both are dynamically imported so
// a piano-only session never pulls this code in.
import { pitchIndex } from '../data/notes'
import { BUGARIJA_STRINGS, findBugarijaShape } from './bugarijaChords'

const SUFFIX_MAP = {
  maj: 'major', min: 'minor', dom7: '7', aug: 'aug', dim: 'dim', dim7: 'dim7',
  maj7: 'maj7', min7: 'm7', m7b5: 'm7b5',
}

const INSTRUMENTS = {
  guitar: {
    strings: 6,
    // Keys of chords-db's `chords` object (mixed sharps/flats), indexed the
    // same way as our chromatic pitch-class index (C=0 ... B=11). Note the
    // object spells the sharps out ('Csharp'), unlike its `keys` list ('C#').
    keys: ['C', 'Csharp', 'D', 'Eb', 'E', 'F', 'Fsharp', 'G', 'Ab', 'A', 'Bb', 'B'],
    load: () => import('@tombatossals/chords-db/lib/guitar.json').then((m) => m.default || m),
  },
  ukulele: {
    strings: 4,
    // ukulele.json spells every accidental as a flat.
    keys: ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'],
    load: () => import('@tombatossals/chords-db/lib/ukulele.json').then((m) => m.default || m),
  },
  // No chord database exists for this one: shapes are computed on the fly
  // (see bugarijaChords.js) rather than loaded, since its open strings
  // already form a chord and every fingering follows from that.
  bugarija: {
    strings: BUGARIJA_STRINGS,
    generate: (root, qual) => findBugarijaShape(pitchIndex(root), qual),
  },
}

const dataCache = {}
function loadData(instrument) {
  if (!dataCache[instrument]) dataCache[instrument] = INSTRUMENTS[instrument].load()
  return dataCache[instrument]
}

export async function findChordShape(instrument, root, qual) {
  const config = INSTRUMENTS[instrument]
  if (config.generate) return config.generate(root, qual)
  const data = await loadData(instrument)
  const key = config.keys[pitchIndex(root)]
  const suffix = SUFFIX_MAP[qual]
  const entries = data.chords[key]
  const entry = entries && entries.find((c) => c.suffix === suffix)
  if (!entry || !entry.positions.length) return null
  return entry.positions[0]
}

function toSvguitarChord(shape, strings) {
  // Every string gets an explicit marker (fretted, 'x' muted, or 0 open).
  // Leaving a string out of the array (instead of marking it open) saves
  // svguitar from reserving the indicator row above the nut, which makes
  // chords with no open/muted strings (e.g. a full barre) render shorter
  // than ones with at least one open or muted string — misaligning a row
  // of diagrams at different scales. Always marking every string keeps
  // every diagram's layout, and so its nut position, identical.
  const fingers = shape.frets.map((fret, i) => {
    const stringNum = strings - i // chords-db orders lowest string first
    if (fret === -1) return [stringNum, 'x']
    if (fret === 0) return [stringNum, 0]
    const fingerNum = shape.fingers[i]
    return fingerNum > 0 ? [stringNum, fret, String(fingerNum)] : [stringNum, fret]
  })
  const barres = (shape.barres || []).map((fret) => ({ fromString: strings, toString: 1, fret }))
  return { fingers, barres, position: shape.baseFret || 1 }
}

export async function renderFrettedChord(containerEl, instrument, root, qual) {
  const config = INSTRUMENTS[instrument]
  const shape = await findChordShape(instrument, root, qual)
  containerEl.innerHTML = ''
  if (!shape) return false
  const { SVGuitarChord } = await import('svguitar')
  const chart = new SVGuitarChord(containerEl)
  chart
    .configure({
      strings: config.strings,
      frets: shape.fretsShown || 4,
      color: 'var(--fg)',
      backgroundColor: 'transparent',
      fretLabelColor: 'var(--fg-dim)',
      stringColor: 'var(--fg-dim)',
      fingerColor: 'var(--accent)',
      fingerTextColor: '#1a1205',
    })
    .chord(toSvguitarChord(shape, config.strings))
    .draw()
  return true
}
