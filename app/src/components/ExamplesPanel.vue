<script setup>
import MusicText from './MusicText.vue'
import { computed } from 'vue'
import { useChordState } from '../composables/useChordState'
import { useAudio } from '../composables/useAudio'
import { usePlayback } from '../composables/usePlayback'
import { EXAMPLES as EXAMPLES_PROG, resolveChord as resolveProg } from '../data/progressions'
import { EXAMPLES as EXAMPLES_DH, resolveChord as resolveDH } from '../data/darkHarmony'
import { EXAMPLES as EXAMPLES_P2, resolveChord as resolveP2 } from '../data/progressions2'
import { chordName, spell } from '../data/notes'
import { useI18n } from '../i18n'

const state = useChordState()
const { playChord } = useAudio()
const { playAll } = usePlayback()
const { t, chord, roman } = useI18n()

// Names the key actually shown (the examples transpose with the key picker).
const subtitle = computed(() => {
  const minor = state.deck.value === 'darkharmony'
  const note = chord(spell(state.key.value, 0, { minor }))
  const key = t('key.name', { note, minor })
  return t('examples.sub', { key })
})

const MAIN_ROMANS_DH = new Set(['i', 'bIII', 'iv', 'bVI', 'v', '#vii', 'ii'])

const rows = computed(() => {
  const key = state.key.value
  if (state.deck.value === 'darkharmony') {
    return EXAMPLES_DH.map((ex, i) => ({
      label: t('examples.darkharmony')[i] ?? ex.label,
      chords: ex.seq.map((ref) => {
        const r = resolveDH(key, ref)
        return { root: r.root, qual: r.qual, label: r.label, roman: r.roman, colorClass: MAIN_ROMANS_DH.has(r.roman) ? 'c-main' : 'c-modal' }
      }),
    }))
  }
  if (state.deck.value === 'progressions2') {
    // Played as printed on the card (triads), whatever the +7 switch says.
    return EXAMPLES_P2.map((ex, i) => ({
      label: t('examples.progressions2')[i],
      chords: ex.seq.map((ref) => {
        const r = resolveP2(key, ref.col, ref.id, false)
        return { root: r.root, qual: r.qual, label: r.label, roman: r.roman, colorClass: `c-${ref.col}` }
      }),
    }))
  }
  return EXAMPLES_PROG.map((ex, i) => ({
    label: t('examples.progressions')[i] ?? ex.label,
    chords: ex.seq.map((ref) => {
      const r = resolveProg(key, ref.col, ref.id)
      return { root: r.root, qual: r.qual, label: chordName(r.root, r.qual), roman: r.roman, colorClass: `c-${ref.col}` }
    }),
  }))
})

function loadRow(row) {
  state.loadProgression(row.chords.map((c) => ({ root: c.root, qual: c.qual, label: c.label, roman: c.roman })))
  playAll()
}
</script>

<template>
  <section class="examples">
    <h2>{{ t('examples.title') }}</h2>
    <p class="sub"><MusicText :text="subtitle" /></p>
    <div
      v-for="row in rows"
      :key="row.label"
      class="example-row"
    >
      <div class="example-label">{{ row.label }}</div>
      <div class="example-chips">
        <template v-for="(ch, i) in row.chords" :key="i">
          <button class="example-chip mono" :class="ch.colorClass" :title="roman(ch.roman)" @click="playChord(state.instrument.value, ch)"><MusicText :text="chord(ch.label)" /></button>
          <span v-if="i < row.chords.length - 1" class="example-sep">&rarr;</span>
        </template>
      </div>
      <button class="btn example-play" @click="loadRow(row)">{{ t('examples.load') }} &#9654;&#xFE0E;</button>
    </div>
  </section>
</template>

<style scoped>
.examples {
  background: var(--surface); border: 1px solid var(--border); border-radius: 16px;
  padding: 1.2rem 1.4rem 1.4rem; margin-bottom: 1.75rem;
  container-type: inline-size;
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
@container (max-width: 560px) {
  .example-row { row-gap: .5rem; }
  .example-label { width: 100%; }
}
.btn {
  font: 600 .82rem 'Inter', sans-serif; border: 1px solid var(--border); background: var(--surface-2);
  color: var(--fg); border-radius: 9px; padding: .55rem .9rem; cursor: pointer;
}
.btn:hover { border-color: var(--accent); }
</style>
