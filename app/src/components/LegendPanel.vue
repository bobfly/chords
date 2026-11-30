<script setup>
import MusicText from './MusicText.vue'
import { useChordState } from '../composables/useChordState'
import { computed } from 'vue'
import { useI18n } from '../i18n'
const state = useChordState()
const { t, roman } = useI18n()
const items = computed(() => t(`legend.${state.deck.value}`))
</script>

<template>
  <section class="legend">
    <div v-for="item in items" :key="item.term" class="legend-item"><b><MusicText :text="roman(item.term)" /></b> <MusicText :text="roman(item.text)" /></div>
  </section>
</template>

<style scoped>
.legend {
  display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: .9rem;
  margin-bottom: 1.75rem;
}
.legend-item {
  background: var(--surface); border: 1px solid var(--border); border-radius: 12px;
  padding: .85rem .95rem; font-size: .84rem; color: var(--fg-dim); line-height: 1.5;
}
.legend-item b { color: var(--fg); }
</style>
