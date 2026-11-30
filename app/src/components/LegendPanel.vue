<script setup>
import { useChordState } from '../composables/useChordState'
const state = useChordState()
</script>

<template>
  <section class="legend">
    <template v-if="state.deck.value === 'progressions'">
      <div class="legend-item"><b>Main chords</b> chain in order, I&ndash;vi&ndash;IV&ndash;ii&ndash;V&ndash;iii. Follow the chain, or jump freely between any of the six.</div>
      <div class="legend-item"><b>Modal interchange</b> borrows from the parallel minor key. Swap one in for I, ii, IV or V, and mix between the four.</div>
      <div class="legend-item"><b>Secondary dominants</b> tonicize a single chord each. Don't mix &mdash; each one resolves only where its arrow points.</div>
    </template>
    <template v-else>
      <div class="legend-item"><b>Main chords</b> are the seven harmonic-minor chords. All seven mix freely &mdash; there's no fixed order.</div>
      <div class="legend-item"><b>Secondary diminished</b> chords are one symmetric diminished-7th spelled four ways. Any of the four resolves to its target.</div>
      <div class="legend-item"><b>Neapolitan (bII)</b> is a bright major chord a half-step above the tonic, used to approach v.</div>
    </template>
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
