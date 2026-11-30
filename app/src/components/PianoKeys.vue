<script setup>
import { computed } from 'vue'
import { pitchIndex } from '../data/notes'
import { useI18n } from '../i18n'

const { t } = useI18n()

const props = defineProps({
  notes: { type: Array, default: () => [] }, // note names, e.g. ['C', 'E', 'G']
})

const WHITE_PCS = [0, 2, 4, 5, 7, 9, 11]
const BLACK_PCS = [1, 3, 6, 8, 10]
// index of the white key each black key sits just to the right of
const BLACK_AFTER_WHITE = { 1: 0, 3: 1, 6: 3, 8: 4, 10: 5 }

const WHITE_W = 40
const WHITE_H = 140
const BLACK_W = 24
const BLACK_H = 88

const activeSet = computed(() => new Set(props.notes.map((n) => pitchIndex(n))))

const whiteKeys = computed(() => WHITE_PCS.map((pc, i) => ({
  pc, x: i * WHITE_W, active: activeSet.value.has(pc),
})))
const blackKeys = computed(() => BLACK_PCS.map((pc) => ({
  pc, x: BLACK_AFTER_WHITE[pc] * WHITE_W + WHITE_W - BLACK_W / 2, active: activeSet.value.has(pc),
})))

const viewBoxWidth = WHITE_PCS.length * WHITE_W
</script>

<template>
  <svg class="piano" :viewBox="`0 0 ${viewBoxWidth} ${WHITE_H}`" role="img" :aria-label="t('howToPlay.pianoAria')">
    <rect
      v-for="k in whiteKeys" :key="'w' + k.pc"
      class="key white" :class="{ active: k.active }"
      :x="k.x" y="0" :width="WHITE_W" :height="WHITE_H" rx="3"
    />
    <rect
      v-for="k in blackKeys" :key="'b' + k.pc"
      class="key black" :class="{ active: k.active }"
      :x="k.x" y="0" :width="BLACK_W" :height="BLACK_H" rx="2"
    />
  </svg>
</template>

<style scoped>
.piano { width: 100%; max-width: 280px; display: block; }
.key { stroke: var(--border); stroke-width: 1; }
.key.white { fill: var(--surface-2); }
.key.black { fill: var(--fg); opacity: .85; }
.key.active.white { fill: var(--accent); }
.key.active.black { fill: var(--accent); opacity: 1; }
</style>
