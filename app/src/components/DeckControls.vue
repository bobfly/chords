<script setup>
import { useChordState } from '../composables/useChordState'
import { useAudio } from '../composables/useAudio'

const state = useChordState()
const { preload } = useAudio()

const INSTRUMENTS = [
  { value: 'guitar', label: 'Guitar' },
  { value: 'ukulele', label: 'Ukulele' },
  { value: 'piano', label: 'Piano' },
]

function onInstrumentChange(value) {
  state.setInstrument(value)
  preload(value)
}
</script>

<template>
  <section class="controls" aria-label="Deck and instrument">
    <div class="control-group">
      <span class="control-label mono">DECK</span>
      <select class="select mono" :value="state.deck.value" @change="state.setDeck($event.target.value)">
        <option value="progressions">Progressions</option>
        <option value="darkharmony">Dark Harmony</option>
      </select>
    </div>
    <div class="control-divider"></div>
    <div class="control-group" role="radiogroup" aria-label="Instrument">
      <span class="control-label mono">INSTRUMENT</span>
      <div class="radio-row">
        <label
          v-for="inst in INSTRUMENTS" :key="inst.value"
          class="radio-pill" :class="{ checked: state.instrument.value === inst.value }"
        >
          <input
            type="radio" name="instrument" :value="inst.value"
            :checked="state.instrument.value === inst.value"
            @change="onInstrumentChange(inst.value)"
          >
          {{ inst.label }}
        </label>
      </div>
    </div>
  </section>
</template>

<style scoped>
.controls {
  display: flex; flex-wrap: wrap; gap: 1rem;
  background: var(--surface); border: 1px solid var(--border); border-radius: 14px;
  padding: 1rem 1.1rem; margin-bottom: 1rem;
}
.control-group { display: flex; align-items: center; gap: .7rem; flex-wrap: wrap; }
.control-label { font: 600 .72rem/1 'IBM Plex Mono', monospace; letter-spacing: .12em; color: var(--fg-dim); white-space: nowrap; }
.select {
  font-family: 'IBM Plex Mono', monospace; font-size: .9rem; font-weight: 600;
  border: 1px solid var(--border); background: var(--surface-2); color: var(--fg);
  border-radius: 8px; padding: .5rem .7rem; cursor: pointer;
}
.select:focus-visible { outline: 2px solid var(--focus); outline-offset: 2px; }
.radio-row { display: flex; gap: .4rem; }
.radio-pill {
  display: flex; align-items: center; gap: .4rem; font-size: .85rem; font-weight: 600;
  border: 1px solid var(--border); background: var(--surface-2); color: var(--fg-dim);
  border-radius: 999px; padding: .4rem .8rem .4rem .6rem; cursor: pointer;
}
.radio-pill input { accent-color: var(--accent); margin: 0; }
.radio-pill.checked { color: var(--fg); border-color: var(--accent); }
.control-divider { width: 1px; align-self: stretch; background: var(--border); }
</style>
