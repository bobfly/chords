<script setup>
import { useChordState } from '../composables/useChordState'
import { useAudio } from '../composables/useAudio'
import { useI18n, LANGUAGES } from '../i18n'
import { ref } from 'vue'
import { UKULELE_SOUNDS, getUkuleleSound, setUkuleleSound } from '../audio/engine'

const state = useChordState()
const { preload } = useAudio()

const { t, lang, setLang } = useI18n()
const INSTRUMENTS = ['guitar', 'ukulele', 'bugarija', 'piano']
const DECKS = ['progressions', 'progressions2', 'darkharmony']

// Temporary: lets the ukulele sound options be compared by ear.
const sound = ref(getUkuleleSound())
function onSoundChange(value) {
  setUkuleleSound(value)
  sound.value = value
  preload(state.instrument.value)
}

function onInstrumentChange(value) {
  state.setInstrument(value)
  preload(value)
}
</script>

<template>
  <section class="controls" :aria-label="t('controls.aria')">
    <label class="control-group deck">
      <span class="control-label mono">{{ t('controls.deck') }}</span>
      <select class="select mono" :value="state.deck.value" @change="state.setDeck($event.target.value)">
        <option v-for="d in DECKS" :key="d" :value="d">{{ t(`decks.${d}.title`) }}</option>
      </select>
    </label>
    <label class="control-group">
      <span class="control-label mono">{{ t('controls.instrument') }}</span>
      <select class="select mono" :value="state.instrument.value" @change="onInstrumentChange($event.target.value)">
        <option v-for="inst in INSTRUMENTS" :key="inst" :value="inst">{{ t(`instruments.${inst}`) }}</option>
      </select>
    </label>
    <label v-if="state.instrument.value === 'ukulele'" class="control-group deck">
      <span class="control-label mono">{{ t('controls.sound') }}</span>
      <select class="select mono" :value="sound" @change="onSoundChange($event.target.value)">
        <option v-for="s in UKULELE_SOUNDS" :key="s.value" :value="s.value">{{ s.label }}</option>
      </select>
    </label>
    <label class="control-group">
      <span class="control-label mono">{{ t('controls.language') }}</span>
      <select class="select mono" :value="lang" @change="setLang($event.target.value)">
        <option v-for="l in LANGUAGES" :key="l.value" :value="l.value" :lang="l.value">{{ l.label }}</option>
      </select>
    </label>
  </section>
</template>

<style scoped>
.controls {
  display: flex; flex-wrap: wrap; gap: .9rem;
  background: var(--surface); border: 1px solid var(--border); border-radius: 14px;
  padding: 1rem 1.1rem;
}
.control-group { display: flex; flex-direction: column; gap: .5rem; min-width: 0; flex: 1 1 110px; }
/* Deck names are the longest values ("Harmonijski mol", "Progressions II"), so give it more room. */
.control-group.deck { flex: 1.6 1 180px; }
.control-label { font: 600 .72rem/1 'Noto Music', 'IBM Plex Mono', monospace; letter-spacing: .12em; color: var(--fg-dim); white-space: nowrap; text-transform: uppercase; }
.select {
  width: 100%;
  font-family: 'Noto Music', 'IBM Plex Mono', monospace; font-size: .9rem; font-weight: 600;
  border: 1px solid var(--border); background: var(--surface-2); color: var(--fg);
  border-radius: 8px; padding: .5rem .7rem; cursor: pointer;
}
.select:hover { border-color: var(--accent); }
.select:focus-visible { outline: 2px solid var(--focus); outline-offset: 2px; }
@media (max-width: 480px) {
  .select { font-size: .8rem; padding: .5rem .55rem; }
}
</style>
