import { ref, watchEffect } from 'vue'
import { en } from './en'
import { hr } from './hr'

// Tiny i18n: two languages don't justify a library. `t('a.b', { n: 1 })`
// looks up a dotted key; a function value is called with the params (used
// for plurals and interpolation). Chord/note names go through `chord()`,
// which only changes how a name is *displayed* — the stored and played
// note names stay English internally.

const MESSAGES = { en, hr }
const STORAGE_KEY = 'chordfiles-lang'

function initialLang() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved && MESSAGES[saved]) return saved
  } catch { /* storage unavailable */ }
  const nav = (typeof navigator !== 'undefined' && navigator.language) || ''
  return nav.toLowerCase().startsWith('hr') ? 'hr' : 'en'
}

const lang = ref(initialLang())

watchEffect(() => {
  document.documentElement.lang = lang.value
  document.title = MESSAGES[lang.value].appTitle
})

function lookup(messages, key) {
  return key.split('.').reduce((obj, part) => (obj == null ? obj : obj[part]), messages)
}

function t(key, params = {}) {
  let value = lookup(MESSAGES[lang.value], key)
  if (value == null) value = lookup(en, key) // fall back to English
  if (value == null) return key
  return typeof value === 'function' ? value(params) : value
}

// Croatian (German-style) note names: B is called H, and B-flat is called B.
// Rewrites every note letter in a chord label, e.g. 'Bbm' -> 'Bm',
// 'B7' -> 'H7', 'A#/Bb°7' -> 'A#/B°7'. Only for display.
function croatianNotes(label) {
  return label.replace(/([A-G])(#|b)?/g, (_, letter, acc = '') => {
    if (letter === 'B' && acc === 'b') return 'B'
    if (letter === 'B') return 'H' + acc
    return letter + acc
  })
}

// Typeset accidentals as real music signs, the way the printed cards do:
// 'Eb' -> 'E♭', 'F#m' -> 'F♯m', 'Bm7b5' -> 'Bm7♭5'. Data and audio keep
// plain ASCII names; this is display only.
function musicSigns(label) {
  return label
    .replace(/([A-H])#/g, '$1♯')
    .replace(/([A-H])b/g, '$1♭')
    .replace(/7b5/g, '7♭5')
}

function chord(label) {
  if (!label) return label
  return musicSigns(lang.value === 'hr' ? croatianNotes(label) : label)
}

// Roman numerals and text that contains them: 'bVI' -> '♭VI', '#vii' -> '♯vii'.
// Only a 'b' directly before an upper-case numeral counts, so ordinary words
// (e.g. Croatian 'bilo') are left alone.
function roman(text) {
  if (!text) return text
  return text.replace(/(^|[^A-Za-z])b(?=[IV])/g, '$1♭').replace(/#(?=[iv])/gi, '♯')
}

function setLang(value) {
  if (!MESSAGES[value]) return
  lang.value = value
  try { localStorage.setItem(STORAGE_KEY, value) } catch { /* not essential */ }
}

export const LANGUAGES = [
  { value: 'en', label: 'English' },
  { value: 'hr', label: 'Hrvatski' },
]

export function useI18n() {
  return { lang, setLang, t, chord, roman }
}
