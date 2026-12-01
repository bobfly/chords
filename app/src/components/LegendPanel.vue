<script setup>
import MusicText from './MusicText.vue'
import { useChordState } from '../composables/useChordState'
import { computed } from 'vue'
import { useI18n } from '../i18n'

const state = useChordState()
const { t, roman } = useI18n()

// Each legend entry is colored and iconed to match the diagram group it
// describes (see ChordGroup's own icon/colorClass use in each *Diagram.vue),
// so the legend reads as a key to the diagram rather than a separate wall of
// text. Order must track the legend.<deck> translation arrays exactly.
const META = {
  progressions: [
    { color: 'main', icon: 'loop' },
    { color: 'modal', icon: 'loop' },
    { color: 'dom', icon: 'no-loop' },
  ],
  progressions2: [
    { color: 'main', icon: 'loop' },
    { color: 'modal', icon: 'loop' },
    { color: 'dom', icon: 'no-loop' },
  ],
  darkharmony: [
    { color: 'main', icon: 'loop' },
    { color: 'modal', icon: 'loop' },
    { color: 'modal', icon: '' },
    { color: 'dom', icon: 'no-loop' },
  ],
}

const items = computed(() => {
  const meta = META[state.deck.value] || []
  return t(`legend.${state.deck.value}`).map((item, i) => ({ ...item, ...(meta[i] || { color: 'main', icon: '' }) }))
})
</script>

<template>
  <section class="legend">
    <div v-for="item in items" :key="item.term" class="legend-item" :class="`c-${item.color}`">
      <div class="legend-term">
        <span v-if="item.icon === 'loop'" class="icon" aria-hidden="true">&#8635;</span>
        <span v-else-if="item.icon === 'no-loop'" class="icon" aria-hidden="true">&#10547;</span>
        <MusicText :text="roman(item.term)" />
      </div>
      <div class="legend-text"><MusicText :text="roman(item.text)" /></div>
    </div>
  </section>
</template>

<style scoped>
.legend {
  display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: .9rem;
  margin-bottom: 1.75rem;
}
.legend-item {
  background: var(--surface); border: 1px solid var(--border); border-left: 3px solid var(--item-c);
  border-radius: 10px; padding: .85rem .95rem; font-size: .84rem; line-height: 1.5;
}
.legend-item.c-main { --item-c: var(--main-c); }
.legend-item.c-modal { --item-c: var(--modal-c); }
.legend-item.c-dom { --item-c: var(--dom-c); }
.legend-term {
  display: flex; align-items: center; gap: .35rem;
  font: 700 .72rem/1.2 'Noto Music', 'IBM Plex Mono', monospace; letter-spacing: .04em; text-transform: uppercase;
  color: var(--item-c); margin-bottom: .4rem;
}
.legend-term .icon { font-size: .95rem; line-height: 1; }
.legend-text { color: var(--fg-dim); }
</style>
