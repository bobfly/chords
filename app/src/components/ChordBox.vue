<script setup>
import MusicText from './MusicText.vue'
import { useI18n } from '../i18n'

const { chord, roman: romanText } = useI18n()
defineProps({
  name: { type: String, required: true },
  roman: { type: String, default: '' },
  target: { type: String, default: '' },
  colorClass: { type: String, default: 'q-main' }, // q-main | q-modal | q-dom
  active: { type: Boolean, default: false },
  suggested: { type: Boolean, default: false },
  boxId: { type: String, default: '' },
  col: { type: String, default: '' },
})
defineEmits(['select'])
</script>

<template>
  <button
    class="chord-box mono"
    :class="[colorClass, { active, suggested }]"
    :data-id="boxId"
    :data-col="col"
    @click="$emit('select')"
  >
    <span v-if="roman" class="roman"><MusicText :text="romanText(roman)" /></span>
    <span class="name"><MusicText :text="chord(name)" /></span>
    <span v-if="target" class="target">&rarr; <MusicText :text="romanText(target)" /></span>
  </button>
</template>

<style scoped>
.chord-box {
  height: 58px;
  flex: 1;
  min-width: 56px;
  border-radius: 10px;
  border: 1.5px solid var(--border);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1px;
  cursor: pointer;
  position: relative;
  background: var(--surface-2);
  color: var(--fg);
}
.roman { font-size: .62rem; letter-spacing: .04em; opacity: .8; }
.name { font-size: 1.1rem; font-weight: 700; line-height: 1.1; }
.target { font-size: .58rem; opacity: .85; }

.q-main { border-color: color-mix(in srgb, var(--main-c) 55%, var(--border)); }
.q-modal { border-color: color-mix(in srgb, var(--modal-c) 55%, var(--border)); }
.q-dom { border-color: color-mix(in srgb, var(--dom-c) 55%, var(--border)); }
.q-main .name { color: var(--main-c); }
.q-modal .name { color: var(--modal-c); }
.q-dom .name { color: var(--dom-c); }

.chord-box:hover { filter: brightness(1.12); }
.chord-box:focus-visible { outline: 2px solid var(--focus); outline-offset: 2px; }
.chord-box.active { background: var(--accent); color: #1a1205; }
.chord-box.active .name, .chord-box.active .roman, .chord-box.active .target { color: #1a1205; }
.chord-box.suggested { box-shadow: 0 0 0 2px var(--accent) inset; }
</style>
