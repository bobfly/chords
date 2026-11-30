<script setup>
import { computed } from 'vue'
import { useChordState } from './composables/useChordState'
import { useI18n } from './i18n'
import DeckControls from './components/DeckControls.vue'
import KeySelector from './components/KeySelector.vue'
import ProgressionsDiagram from './components/ProgressionsDiagram.vue'
import DarkHarmonyDiagram from './components/DarkHarmonyDiagram.vue'
import Progressions2Diagram from './components/Progressions2Diagram.vue'
import ExamplesPanel from './components/ExamplesPanel.vue'
import ChordDiagramPanel from './components/ChordDiagramPanel.vue'
import LegendPanel from './components/LegendPanel.vue'
import ProgressionBuilder from './components/ProgressionBuilder.vue'

const state = useChordState()

const { t } = useI18n()

const heading = computed(() => `${t(`decks.${state.deck.value}.title`)} — ${t(`instruments.${state.instrument.value}`)}`)
const subheading = computed(() => t(`decks.${state.deck.value}.sub`))
</script>

<template>
  <div class="page">
    <header class="hero">
      <div class="hero-text">
        <h1>{{ heading }}</h1>
        <p class="sub">{{ subheading }}</p>
      </div>
      <DeckControls class="hero-deck" />
    </header>

    <div class="layout">
      <div class="col-main">
        <KeySelector />
        <section class="diagram-wrap">
          <ProgressionsDiagram v-if="state.deck.value === 'progressions'" />
          <Progressions2Diagram v-else-if="state.deck.value === 'progressions2'" />
          <DarkHarmonyDiagram v-else />
        </section>
        <ChordDiagramPanel />
      </div>
      <aside class="col-side">
        <ExamplesPanel />
        <LegendPanel />
      </aside>
    </div>
  </div>

  <ProgressionBuilder />
</template>

<style scoped>
.page {
  padding: 2.5rem clamp(1.25rem, 3vw, 3rem) 6rem;
  max-width: 1800px;
  margin: 0 auto;
}
.hero {
  display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between;
  gap: 1.25rem 2rem; margin-bottom: 1.75rem;
}
.hero-text { flex: 1 1 420px; min-width: 0; }
.hero-deck { flex: 0 1 380px; }
h1 { font-size: clamp(1.7rem, 4.5vw, 2.4rem); font-weight: 600; }
.sub { color: var(--fg-dim); max-width: 64ch; line-height: 1.55; margin: .75rem 0 0; font-size: .98rem; }
.diagram-wrap { margin-bottom: 1.75rem; }

.layout { display: grid; grid-template-columns: minmax(0, 1fr); }
@media (min-width: 1100px) {
  /* Header and body share the same two columns, so the deck card lines up
     exactly with the sidebar ("How to use it") below it. */
  .hero, .layout {
    display: grid;
    grid-template-columns: minmax(0, 1.65fr) minmax(340px, 1fr);
    gap: 1.75rem; align-items: end;
  }
  .layout { align-items: start; }
  .col-side :deep(.legend) { grid-template-columns: 1fr; }
}
</style>
