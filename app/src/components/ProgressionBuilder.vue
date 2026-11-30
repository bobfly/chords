<script setup>
import MusicText from './MusicText.vue'
import { computed, onMounted, onBeforeUnmount } from 'vue'
import { useChordState } from '../composables/useChordState'
import { usePlayback } from '../composables/usePlayback'
import { useI18n } from '../i18n'

const state = useChordState()
const { autoPlaying, playAll, stop, next, prev, goTo } = usePlayback()
const { t, chord } = useI18n()

const playingIndex = state.playingIndex
const hasChords = computed(() => state.progression.value.length > 0)

// Bluetooth page-turner pedals send PageDown/PageUp or arrow keys, so all of
// those step through the progression; Space steps too when nothing that
// Space would activate (a button, a field) has focus.
const NEXT_KEYS = new Set(['ArrowRight', 'ArrowDown', 'PageDown'])
const PREV_KEYS = new Set(['ArrowLeft', 'ArrowUp', 'PageUp'])

function isTypingTarget(el) {
  return !!el && (el.isContentEditable || ['INPUT', 'SELECT', 'TEXTAREA'].includes(el.tagName))
}

function onKeydown(e) {
  if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return
  if (!hasChords.value || isTypingTarget(e.target)) return
  let action = null
  if (NEXT_KEYS.has(e.key)) action = next
  else if (PREV_KEYS.has(e.key)) action = prev
  else if (e.key === ' ' && !e.target.closest?.('button, a, [role="button"]')) action = next
  else if (e.key === 'Escape' && playingIndex.value >= 0) action = stop
  if (!action) return
  e.preventDefault() // the page follows the current chord by itself
  action()
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  stop()
})
</script>

<template>
  <footer class="builder">
    <div class="builder-row">
      <div class="chips">
        <span v-if="!hasChords" class="placeholder">{{ t('builder.placeholder') }}</span>
        <span
          v-for="(ch, i) in state.progression.value"
          :key="i"
          class="chip mono"
          :class="{ playing: playingIndex === i }"
        >
          <button class="chip-label" :aria-label="t('builder.playChord', { name: chord(ch.label) })" @click="goTo(i)"><MusicText :text="chord(ch.label)" /></button>
          <button class="chip-remove" :aria-label="t('builder.removeChord', { name: chord(ch.label) })" @click.stop="state.removeChordAt(i)">&times;</button>
        </span>
      </div>
      <span v-if="hasChords" class="hint mono">{{ t('builder.hint') }}</span>
      <div class="builder-controls">
        <div class="transport" role="group" :aria-label="t('builder.playback')">
          <button class="btn btn-icon" :disabled="!hasChords" :aria-label="t('builder.prev')" :title="t('builder.prevTitle')" @click="prev">&#9664;&#xFE0E;</button>
          <button v-if="autoPlaying" class="btn btn-accent" @click="stop">&#9632;&#xFE0E; {{ t('builder.stop') }}</button>
          <button v-else class="btn btn-accent" :disabled="!hasChords" @click="playAll">&#9654;&#xFE0E; {{ t('builder.play') }}</button>
          <button class="btn btn-icon" :disabled="!hasChords" :aria-label="t('builder.next')" :title="t('builder.nextTitle')" @click="next">&#9654;&#xFE0E;</button>
        </div>
        <button class="btn" :disabled="!hasChords" @click="state.undo()">{{ t('builder.undo') }}</button>
        <button class="btn" :disabled="!hasChords" @click="state.clear()">{{ t('builder.clear') }}</button>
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
.builder-row { max-width: 1800px; margin: 0 auto; padding-inline: clamp(0rem, 3vw - 1.2rem, 1.8rem); display: flex; align-items: center; gap: 1rem; flex-wrap: wrap; }
.chips { flex: 1; min-width: 180px; display: flex; flex-wrap: wrap; gap: .4rem; align-items: center; }
.placeholder { color: var(--fg-dim); font-size: .85rem; }
.chip {
  display: flex; align-items: center; gap: .15rem; background: var(--surface-2); border: 1px solid var(--border);
  border-radius: 999px; padding: .15rem .3rem .15rem .2rem; font-weight: 700; font-size: .85rem;
}
.chip.playing { background: var(--accent); color: #1a1205; border-color: var(--accent); }
.chip button { border: none; background: none; color: inherit; cursor: pointer; font: inherit; line-height: 1; }
.chip-label { padding: .2rem .25rem .2rem .5rem; border-radius: 999px; }
.chip-remove {
  opacity: .6; font-size: .9rem !important; width: 1.3em; height: 1.3em; border-radius: 50%; padding: 0;
}
.chip-remove:hover { opacity: 1; background: rgba(128, 128, 128, .25); }
.chip button:focus-visible { outline: 2px solid var(--focus); outline-offset: 1px; }
.hint { font-size: .72rem; color: var(--fg-dim); white-space: nowrap; }
@media (max-width: 760px), (hover: none) { .hint { display: none; } }
.transport { display: flex; gap: .25rem; }
.btn-icon { padding-inline: .7rem; }
.builder-controls { display: flex; gap: .5rem; flex-shrink: 0; flex-wrap: wrap; }
.btn {
  font: 600 .82rem 'Inter', sans-serif; border: 1px solid var(--border); background: var(--surface-2);
  color: var(--fg); border-radius: 9px; padding: .55rem .9rem; cursor: pointer;
}
.btn:hover { border-color: var(--accent); }
.btn:disabled { opacity: .4; cursor: not-allowed; }
.btn-accent { background: var(--accent); color: #1a1205; border-color: var(--accent); }
.btn:focus-visible { outline: 2px solid var(--focus); outline-offset: 2px; }
</style>
