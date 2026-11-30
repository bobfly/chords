<script setup>
import MusicText from './MusicText.vue'
import ChordBox from './ChordBox.vue'
import { useI18n } from '../i18n'

const { roman } = useI18n()

defineProps({
  icon: { type: String, default: '' }, // 'loop' | 'no-loop' | ''
  title: { type: String, required: true },
  hint: { type: String, default: '' },
  narrow: { type: Boolean, default: false },
  boxes: { type: Array, required: true }, // [{ id, col, name, roman, target, colorClass, active, suggested, colStart? }]
  // When set, boxes sit on a fixed grid of this many columns and each box's
  // `colStart` places it (empty columns stay empty), like the printed card.
  columns: { type: Number, default: 0 },
  // 'below' puts the title under the boxes, right-aligned (as on the card),
  // keeping the gap above free for connector arrows.
  headPosition: { type: String, default: 'above' },
})
defineEmits(['select'])
</script>

<template>
  <div class="group" :class="{ narrow, 'head-below': headPosition === 'below' }">
    <div class="group-head mono">
      <span v-if="icon === 'loop'" class="icon">&#8635;</span>
      <span v-else-if="icon === 'no-loop'" class="icon">&#10547;</span>
      {{ title }}
      <span v-if="hint" class="hint">&middot; <MusicText :text="roman(hint)" /></span>
    </div>
    <div class="boxes" :style="columns ? { display: 'grid', gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` } : null">
      <ChordBox
        v-for="box in boxes"
        :key="box.id"
        :box-id="box.id"
        :col="box.col"
        :name="box.name"
        :roman="box.roman"
        :target="box.target"
        :color-class="box.colorClass"
        :active="box.active"
        :suggested="box.suggested"
        :style="box.colStart ? { gridColumn: box.colStart } : null"
        @select="$emit('select', box)"
      />
    </div>
  </div>
</template>

<style scoped>
.group { display: flex; flex-direction: column; flex: 1; min-width: 0; }
.group.narrow { flex: 0.25; }
.group.head-below .group-head { order: 2; justify-content: flex-end; margin: .55rem 0 0; }
.group-head {
  display: flex; align-items: center; gap: .4rem;
  font: 700 .66rem/1.2 'Noto Music', 'IBM Plex Mono', monospace;
  letter-spacing: .06em; color: var(--fg-dim); margin-bottom: .65rem;
  text-transform: uppercase; white-space: nowrap;
}
.group-head .hint { font-weight: 500; opacity: .75; text-transform: none; letter-spacing: 0; }
.group-head .icon { font-size: .95rem; }
.boxes { display: flex; gap: .5rem; }
</style>
