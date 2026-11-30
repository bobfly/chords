import { ref, shallowRef } from 'vue'

const STORAGE_KEY = 'chordfiles-state'

function loadSaved() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

const saved = loadSaved()
const VALID_INSTRUMENTS = new Set(['guitar', 'piano', 'ukulele', 'bugarija'])

// Module-level singletons: one shared app state, no store library needed
// for a page this small. Primitives use `ref`; the progression/selection
// are replaced wholesale rather than mutated, so `shallowRef` avoids
// deep-proxying array contents that never need per-item reactivity.
const VALID_DECKS = new Set(['progressions', 'progressions2', 'darkharmony'])
const deck = ref(VALID_DECKS.has(saved?.deck) ? saved.deck : 'progressions')
const instrument = ref(VALID_INSTRUMENTS.has(saved?.instrument) ? saved.instrument : 'guitar')
const musicKey = ref(typeof saved?.key === 'number' ? saved.key : 0)
const selection = shallowRef(null)
// Whether the "How to play it" chord charts are expanded. Persisted.
const showHowToPlay = ref(saved?.showHowToPlay !== false)
// Progressions II: chords tapped while this is on go in as seventh chords.
const sevenths = ref(saved?.sevenths === true)
// Index of the chord currently sounding during Play, or -1. Not persisted.
const playingIndex = ref(-1)
const progression = shallowRef(Array.isArray(saved?.progression) ? saved.progression : [])

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      deck: deck.value,
      instrument: instrument.value,
      key: musicKey.value,
      progression: progression.value,
      showHowToPlay: showHowToPlay.value,
      sevenths: sevenths.value,
    }))
  } catch {
    // private browsing / storage disabled: not essential, just skip
  }
}

export function useChordState() {
  function setDeck(d) {
    deck.value = d
    selection.value = null
    progression.value = []
    persist()
  }
  function setInstrument(i) {
    instrument.value = i
    persist()
  }
  function setKey(k) {
    musicKey.value = k
    persist()
  }
  function select(sel) {
    selection.value = sel
  }
  function pushChord(chord) {
    progression.value = [...progression.value, chord]
    persist()
  }
  function removeChordAt(i) {
    progression.value = progression.value.filter((_, idx) => idx !== i)
    persist()
  }
  function undo() {
    progression.value = progression.value.slice(0, -1)
    persist()
  }
  function clear() {
    progression.value = []
    selection.value = null
    persist()
  }
  function setSevenths(v) {
    sevenths.value = v
    persist()
  }
  function setShowHowToPlay(v) {
    showHowToPlay.value = v
    persist()
  }
  function loadProgression(chords) {
    progression.value = chords
    persist()
  }

  return {
    deck, instrument, key: musicKey, selection, progression, playingIndex, showHowToPlay, sevenths,
    setDeck, setInstrument, setKey, select,
    pushChord, removeChordAt, undo, clear, loadProgression, setShowHowToPlay, setSevenths,
  }
}
