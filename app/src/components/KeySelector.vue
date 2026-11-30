<script setup>
import MusicText from './MusicText.vue'
import { computed } from 'vue'
import { useChordState } from '../composables/useChordState'
import { NOTES_FLAT } from '../data/notes'
import { useI18n } from '../i18n'

const state = useChordState()
const { t, chord } = useI18n()
const label = computed(() => t(state.deck.value === 'darkharmony' ? 'key.labelMinor' : 'key.label'))
</script>

<template>
  <section class="key-select">
    <span class="key-label mono">{{ label }}</span>
    <div class="key-row" role="group" :aria-label="t('key.aria')">
      <button
        v-for="(note, i) in NOTES_FLAT"
        :key="note"
        class="key-chip mono"
        :aria-pressed="state.key.value === i"
        @click="state.setKey(i)"
      ><MusicText :text="chord(note)" /></button>
    </div>
  </section>
</template>

<style scoped>
.key-select {
  display: flex; flex-wrap: wrap; align-items: center; gap: .9rem;
  background: var(--surface); border: 1px solid var(--border); border-radius: 14px;
  padding: 1rem 1.1rem; margin-bottom: 1.75rem;
}
.key-label { font: 600 .72rem/1 'Noto Music', 'IBM Plex Mono', monospace; letter-spacing: .12em; color: var(--fg-dim); white-space: nowrap; text-transform: uppercase; }
.key-row { display: flex; flex-wrap: wrap; gap: .4rem; flex: 1 1 260px; min-width: 0; }
.key-chip {
  font-family: 'Noto Music', 'IBM Plex Mono', monospace; font-size: .85rem; font-weight: 600;
  border: 1px solid var(--border); background: var(--surface-2); color: var(--fg);
  border-radius: 8px; padding: .4rem .55rem; cursor: pointer; min-width: 2.6em;
}
.key-chip:hover { border-color: var(--accent); }
.key-chip[aria-pressed="true"] { background: var(--accent); color: #1a1205; border-color: var(--accent); }
.key-chip:focus-visible { outline: 2px solid var(--focus); outline-offset: 2px; }
</style>
