<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useChordState } from '../composables/useChordState'
import { NOTES_FLAT, OFFSETS, pitchIndex } from '../data/notes'
import PianoKeys from './PianoKeys.vue'

const state = useChordState()
const panelRef = ref(null)
const unavailable = ref(new Set())

const FRETTED = new Set(['guitar', 'ukulele'])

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
</script>

<template>
  <section v-if="cards.length" ref="panelRef" class="diagram-panel">
    <h2>How to play it</h2>
    <p class="sub">Each chord in your progression below, in order.</p>
    <div class="cards">
      <div v-for="card in cards" :key="card.index" class="card">
        <div class="card-label mono">{{ card.index + 1 }}. {{ card.label }}</div>
        <div v-if="FRETTED.has(state.instrument.value)" class="guitar-chart" :data-chord-index="card.index"></div>
        <PianoKeys v-else :notes="card.tones" />
        <p v-if="unavailable.has(card.index)" class="note">No stock fingering found.</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.diagram-panel {
  background: var(--surface); border: 1px solid var(--border); border-radius: 16px;
  padding: 1.2rem 1.4rem 1.4rem; margin-bottom: 1.75rem;
}
.diagram-panel h2 { font-size: 1.05rem; font-weight: 600; margin-bottom: .2rem; }
.sub { color: var(--fg-dim); font-size: .85rem; margin: 0 0 1.1rem; }
.cards { display: flex; gap: 1.2rem; overflow-x: auto; padding-bottom: .4rem; }
.card { flex: 0 0 auto; width: 150px; }
.card-label { font-size: .78rem; color: var(--fg-dim); margin-bottom: .5rem; }
.guitar-chart { width: 140px; }
.guitar-chart :deep(svg) { width: 100%; height: auto; }
.note { color: var(--fg-dim); font-size: .78rem; margin: .4rem 0 0; }
</style>
