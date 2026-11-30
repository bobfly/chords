<script setup>
import { computed } from 'vue'
import { useChordState } from './composables/useChordState'
import DeckControls from './components/DeckControls.vue'
import KeySelector from './components/KeySelector.vue'
import ProgressionsDiagram from './components/ProgressionsDiagram.vue'
import DarkHarmonyDiagram from './components/DarkHarmonyDiagram.vue'
import ExamplesPanel from './components/ExamplesPanel.vue'
import ChordDiagramPanel from './components/ChordDiagramPanel.vue'
import LegendPanel from './components/LegendPanel.vue'
import ProgressionBuilder from './components/ProgressionBuilder.vue'

const state = useChordState()

const TEXT = {
  progressions: {
    title: 'Progressions',
    sub: 'Six main chords, four borrowed substitutes and six secondary dominants, all transposing live.',
  },
  darkharmony: {
    title: 'Dark Harmony',
    sub: 'Harmonic-minor chord theory as a movable deck: seven main chords, a symmetric diminished-7th that resolves two ways, and a Neapolitan chord.',
  },
}

const INSTRUMENT_LABEL = { guitar: 'Guitar', ukulele: 'Ukulele', piano: 'Piano' }

const heading = computed(() => {
  const t = TEXT[state.deck.value]
  return `${t.title} — ${INSTRUMENT_LABEL[state.instrument.value]}`
})
const subheading = computed(() => TEXT[state.deck.value].sub)
</script>

<template>
  <div class="page">
    <header class="hero">
      <p class="eyebrow mono">chord_files &middot; digitized</p>
      <h1>{{ heading }}</h1>
      <p class="sub">{{ subheading }}</p>
    </header>

    <DeckControls />
    <KeySelector />

    <section class="diagram-wrap">
      <ProgressionsDiagram v-if="state.deck.value === 'progressions'" />
      <DarkHarmonyDiagram v-else />
    </section>

    <ExamplesPanel />
    <LegendPanel />
    <ChordDiagramPanel />
  </div>

  <ProgressionBuilder />
</template>

<style scoped>
.page {
  padding: 2.5rem 1.25rem 6rem;
  max-width: 960px;
  margin: 0 auto;
}
.hero { margin-bottom: 1.5rem; }
.eyebrow {
  font: 600 .72rem/1 'IBM Plex Mono', monospace; letter-spacing: .14em; text-transform: uppercase;
  color: var(--accent); margin: 0 0 .6rem;
}
h1 { font-size: clamp(1.7rem, 4.5vw, 2.4rem); font-weight: 600; }
.sub { color: var(--fg-dim); max-width: 56ch; line-height: 1.55; margin: .75rem 0 0; font-size: .98rem; }
.diagram-wrap { margin-bottom: 1.75rem; }
</style>
