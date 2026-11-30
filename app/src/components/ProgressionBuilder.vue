<script setup>
import { ref, computed, onBeforeUnmount } from 'vue'
import { useChordState } from '../composables/useChordState'
import { useAudio } from '../composables/useAudio'

const state = useChordState()
const { playProgression } = useAudio()

const playingIndex = ref(-1)
let timers = []
function clearTimers() {
  timers.forEach(clearTimeout)
  timers = []
}
onBeforeUnmount(clearTimers)

function handlePlay() {
  clearTimers()
  const chords = state.progression.value
  const step = playProgression(state.instrument.value, chords)
  if (!step) return
  chords.forEach((_, i) => {
    timers.push(setTimeout(() => { playingIndex.value = i }, i * step * 1000))
  })
  timers.push(setTimeout(() => { playingIndex.value = -1 }, chords.length * step * 1000))
}

const hasChords = computed(() => state.progression.value.length > 0)
</script>

<template>
  <footer class="builder">
    <div class="builder-row">
      <div class="chips">
        <span v-if="!hasChords" class="placeholder">Tap a chord above to start a progression</span>
        <span
          v-for="(ch, i) in state.progression.value"
          :key="i"
          class="chip mono"
          :class="{ playing: playingIndex === i }"
        >
          <span>{{ ch.label }}</span>
          <button :aria-label="`Remove ${ch.label}`" @click.stop="state.removeChordAt(i)">&times;</button>
        </span>
      </div>
      <div class="builder-controls">
        <button class="btn btn-accent" :disabled="!hasChords" @click="handlePlay">&#9654; Play</button>
        <button class="btn" :disabled="!hasChords" @click="state.undo()">Undo</button>
        <button class="btn" :disabled="!hasChords" @click="state.clear()">Clear</button>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.builder {
  position: sticky; bottom: 0; z-index: 20;
  background: var(--surface); border-top: 1px solid var(--border);
  padding: .8rem 1.2rem;
}
.builder-row { max-width: 960px; margin: 0 auto; display: flex; align-items: center; gap: 1rem; flex-wrap: wrap; }
.chips { flex: 1; min-width: 180px; display: flex; flex-wrap: wrap; gap: .4rem; align-items: center; }
.placeholder { color: var(--fg-dim); font-size: .85rem; }
.chip {
  display: flex; align-items: center; gap: .4rem; background: var(--surface-2); border: 1px solid var(--border);
  border-radius: 999px; padding: .3rem .4rem .3rem .7rem; font-weight: 700; font-size: .85rem;
}
.chip.playing { background: var(--accent); color: #1a1205; border-color: var(--accent); }
.chip button {
  border: none; background: none; color: inherit; opacity: .6; cursor: pointer; font-size: .9rem; line-height: 1;
  width: 1.3em; height: 1.3em; border-radius: 50%;
}
.chip button:hover { opacity: 1; background: rgba(128, 128, 128, .25); }
.builder-controls { display: flex; gap: .5rem; flex-shrink: 0; }
.btn {
  font: 600 .82rem 'Inter', sans-serif; border: 1px solid var(--border); background: var(--surface-2);
  color: var(--fg); border-radius: 9px; padding: .55rem .9rem; cursor: pointer;
}
.btn:hover { border-color: var(--accent); }
.btn:disabled { opacity: .4; cursor: not-allowed; }
.btn-accent { background: var(--accent); color: #1a1205; border-color: var(--accent); }
.btn:focus-visible { outline: 2px solid var(--focus); outline-offset: 2px; }
</style>
