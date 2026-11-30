<script setup>
import { computed } from 'vue'
import { useChordState } from '../composables/useChordState'
import { useAudio } from '../composables/useAudio'
import { EXAMPLES as EXAMPLES_PROG, resolveChord as resolveProg } from '../data/progressions'
import { EXAMPLES as EXAMPLES_DH, resolveChord as resolveDH } from '../data/darkHarmony'
import { chordName } from '../data/notes'

const state = useChordState()
const { playChord, playProgression } = useAudio()

const subtitle = computed(() => state.deck.value === 'darkharmony'
  ? "The card’s own worked example, in A minor — tap any chord to hear it, or Load to drop the whole line into your progression below."
  : "The card’s own worked example, in C — tap any chord to hear it, or Load to drop the whole line into your progression below.")

const MAIN_ROMANS_DH = new Set(['i', 'bIII', 'iv', 'bVI', 'v', '#vii', 'ii'])

const rows = computed(() => {
  const key = state.key.value
  if (state.deck.value === 'darkharmony') {
    return EXAMPLES_DH.map((ex) => ({
      label: ex.label,
      chords: ex.seq.map((ref) => {
        const r = resolveDH(key, ref)
        return { root: r.root, qual: r.qual, label: r.label, roman: r.roman, colorClass: MAIN_ROMANS_DH.has(r.roman) ? 'c-main' : 'c-modal' }
      }),
    }))
  }
  return EXAMPLES_PROG.map((ex) => ({
    label: ex.label,
    chords: ex.seq.map((ref) => {
      const r = resolveProg(key, ref.col, ref.id)
      return { root: r.root, qual: r.qual, label: chordName(r.root, r.qual), roman: r.roman, colorClass: `c-${ref.col}` }
    }),
  }))
})

function loadRow(row) {
  state.loadProgression(row.chords.map((c) => ({ root: c.root, qual: c.qual, label: c.label, roman: c.roman })))
  playProgression(state.instrument.value, state.progression.value)
}
</script>

<template>
  <section class="examples">
    <h2>How to use it</h2>
    <p class="sub">{{ subtitle }}</p>
    <div
      v-for="row in rows"
      :key="row.label"
      class="example-row"
    >
      <div class="example-label">{{ row.label }}</div>
      <div class="example-chips">
        <template v-for="(ch, i) in row.chords" :key="i">
          <button class="example-chip mono" :class="ch.colorClass" :title="ch.roman" @click="playChord(state.instrument.value, ch)">{{ ch.label }}</button>
          <span v-if="i < row.chords.length - 1" class="example-sep">&rarr;</span>
        </template>
      </div>
      <button class="btn example-play" @click="loadRow(row)">Load &#9654;</button>
    </div>
  </section>
</template>

<style scoped>
.examples {
  background: var(--surface); border: 1px solid var(--border); border-radius: 16px;
  padding: 1.2rem 1.4rem 1.4rem; margin-bottom: 1.75rem;
}
.examples h2 { font-size: 1.05rem; font-weight: 600; margin-bottom: .2rem; }
.sub { color: var(--fg-dim); font-size: .85rem; margin: 0 0 1.1rem; line-height: 1.5; }
.example-row {
  display: flex; align-items: center; gap: .9rem; flex-wrap: wrap;
  padding-block: .7rem; border-top: 1px solid var(--border);
}
.example-row:first-of-type { border-top: none; }
.example-label { flex: 0 0 auto; width: 15em; font-size: .82rem; color: var(--fg-dim); line-height: 1.3; }
.example-chips { display: flex; align-items: center; gap: .35rem; flex-wrap: wrap; flex: 1; min-width: 0; }
.example-chip {
  font-weight: 700; font-size: .9rem;
  border: 1.5px solid var(--border); border-radius: 8px; padding: .3rem .6rem;
  background: var(--surface-2); cursor: pointer; line-height: 1.1;
}
.example-chip.c-main { color: var(--main-c); border-color: color-mix(in srgb, var(--main-c) 55%, var(--border)); }
.example-chip.c-modal { color: var(--modal-c); border-color: color-mix(in srgb, var(--modal-c) 55%, var(--border)); }
.example-chip.c-dom { color: var(--dom-c); border-color: color-mix(in srgb, var(--dom-c) 55%, var(--border)); }
.example-sep { color: var(--fg-dim); font-size: .8rem; flex: 0 0 auto; }
.example-play { flex: 0 0 auto; }
.btn {
  font: 600 .82rem 'Inter', sans-serif; border: 1px solid var(--border); background: var(--surface-2);
  color: var(--fg); border-radius: 9px; padding: .55rem .9rem; cursor: pointer;
}
.btn:hover { border-color: var(--accent); }
</style>
