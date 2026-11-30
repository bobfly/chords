<script setup>
import MusicText from './MusicText.vue'
import { ref, computed, watch, onMounted } from 'vue'
import { useChordState } from '../composables/useChordState'
import { NOTES_FLAT, OFFSETS, pitchIndex } from '../data/notes'
import PianoKeys from './PianoKeys.vue'
import { useI18n } from '../i18n'

const state = useChordState()
const { t, chord } = useI18n()
const panelRef = ref(null)
const unavailable = ref(new Set())

const FRETTED = new Set(['guitar', 'ukulele', 'bugarija'])

const cards = computed(() => state.progression.value.map((ch, i) => {
  const idx = pitchIndex(ch.root)
  const tones = (OFFSETS[ch.qual] || OFFSETS.maj).map((o) => NOTES_FLAT[(idx + o) % 12])
  return { index: i, label: ch.label, root: ch.root, qual: ch.qual, tones }
}))

async function renderFrettedDiagrams() {
  if (!panelRef.value) return
  const instrument = state.instrument.value
  const { renderFrettedChord } = await import('../diagrams/frettedChords')
  const nextUnavailable = new Set()
  for (const card of cards.value) {
    const el = panelRef.value.querySelector(`[data-chord-index="${card.index}"]`)
    if (!el) continue
    const ok = await renderFrettedChord(el, instrument, card.root, card.qual)
    if (!ok) nextUnavailable.add(card.index)
  }
  unavailable.value = nextUnavailable
}

// `immediate: true` on a watcher fires synchronously during setup, before
// the component has mounted — flush: 'post' only governs later, reactive
// invocations. The very first render (e.g. a progression restored from
// localStorage, with no further click to re-trigger the watcher) needs its
// own onMounted call, once panelRef is actually bound.
function maybeRenderFrettedDiagrams() {
  if (FRETTED.has(state.instrument.value)) renderFrettedDiagrams()
}
watch([() => state.progression.value, () => state.instrument.value], maybeRenderFrettedDiagrams, { flush: 'post' })
onMounted(maybeRenderFrettedDiagrams)

// Hands-free follow-along: while the progression plays, keep the chord that
// is sounding on screen, so nobody has to let go of their instrument to scroll.
watch(() => state.playingIndex.value, (i) => {
  if (i < 0 || !panelRef.value) return
  const el = panelRef.value.querySelector(`.card[data-card-index="${i}"]`)
  // Collapsed: nothing to follow, and hidden cards have no position anyway.
  if (el && state.showHowToPlay.value) keepInView(el)
}, { flush: 'post' })

// The progression bar is sticky at the bottom and grows as chips wrap, so
// measure it rather than guessing. Only scroll when the card isn't already
// fully visible, and then centre it in the space above the bar.
function keepInView(el) {
  const bar = document.querySelector('.builder')
  const visibleBottom = window.innerHeight - (bar ? bar.offsetHeight : 0)
  const r = el.getBoundingClientRect()
  const margin = 12
  if (r.top >= margin && r.bottom <= visibleBottom - margin) return
  const target = window.scrollY + r.top - (visibleBottom - r.height) / 2
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: Math.max(0, target), behavior: reduce ? 'auto' : 'smooth' })
}
</script>

<template>
  <section v-if="cards.length" ref="panelRef" class="diagram-panel">
    <h2 class="panel-head">
      <button
        class="toggle"
        :aria-expanded="state.showHowToPlay.value"
        aria-controls="how-to-play-body"
        @click="state.setShowHowToPlay(!state.showHowToPlay.value)"
      >
        <svg class="chevron" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
        <span class="title">{{ t('howToPlay.title') }}</span>
        <span v-if="!state.showHowToPlay.value" class="count mono">{{ t('howToPlay.count', { n: cards.length }) }}</span>
        <span class="action mono">{{ state.showHowToPlay.value ? t('howToPlay.hide') : t('howToPlay.show') }}</span>
      </button>
    </h2>
    <div v-show="state.showHowToPlay.value" id="how-to-play-body">
    <p class="sub">{{ t('howToPlay.sub') }}</p>
    <div class="cards">
      <div
        v-for="card in cards" :key="card.index" class="card"
        :data-card-index="card.index"
        :class="{ playing: state.playingIndex.value === card.index }"
        :aria-current="state.playingIndex.value === card.index ? 'step' : undefined"
      >
        <div class="card-label mono">{{ card.index + 1 }}. <MusicText :text="chord(card.label)" /></div>
        <div v-if="FRETTED.has(state.instrument.value)" class="guitar-chart" :data-chord-index="card.index"></div>
        <PianoKeys v-else :notes="card.tones" />
        <p v-if="unavailable.has(card.index)" class="note">{{ t('howToPlay.noFingering') }}</p>
      </div>
    </div>
    </div>
  </section>
</template>

<style scoped>
.diagram-panel {
  background: var(--surface); border: 1px solid var(--border); border-radius: 16px;
  padding: 1.2rem 1.4rem 1.4rem; margin-bottom: 1.75rem;
}
.panel-head { font-size: 1.05rem; font-weight: 600; margin: 0; }
.toggle {
  width: 100%; display: flex; align-items: center; gap: .55rem;
  background: none; border: none; padding: .2rem 0; margin: 0; color: var(--fg);
  font: inherit; text-align: left; cursor: pointer;
}
.toggle:focus-visible { outline: 2px solid var(--focus); outline-offset: 4px; border-radius: 6px; }
.chevron { flex: 0 0 auto; color: var(--fg-dim); transition: transform .15s; }
.toggle[aria-expanded="false"] .chevron { transform: rotate(-90deg); }
.count { font-size: .75rem; font-weight: 500; color: var(--fg-dim); }
.action {
  margin-left: auto; font-size: .72rem; font-weight: 600; letter-spacing: .06em; text-transform: uppercase;
  color: var(--fg-dim); border: 1px solid var(--border); border-radius: 999px; padding: .25rem .65rem;
}
.toggle:hover .action { color: var(--fg); border-color: var(--accent); }
.diagram-panel:has(.toggle[aria-expanded="false"]) { padding-bottom: 1.2rem; }
.sub { color: var(--fg-dim); font-size: .85rem; margin: .2rem 0 1.1rem; }
.cards {
  display: grid; gap: .9rem;
  grid-template-columns: repeat(auto-fill, minmax(124px, 1fr));
}
.card {
  min-width: 0; padding: .6rem .6rem .7rem; border-radius: 12px;
  border: 1.5px solid transparent;
  transition: border-color .15s, background-color .15s;
}
.card.playing {
  border-color: var(--accent);
  background: color-mix(in srgb, var(--accent) 10%, transparent);
}
.card-label { font-size: .78rem; color: var(--fg-dim); margin-bottom: .5rem; }
.card.playing .card-label { color: var(--accent); font-weight: 700; }
.guitar-chart { width: 100%; max-width: 150px; }
.guitar-chart :deep(svg) { width: 100%; height: auto; display: block; }
.note { color: var(--fg-dim); font-size: .78rem; margin: .4rem 0 0; }
</style>
