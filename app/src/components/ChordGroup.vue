<script setup>
import ChordBox from './ChordBox.vue'

defineProps({
  icon: { type: String, default: '' }, // 'loop' | 'no-loop' | ''
  title: { type: String, required: true },
  hint: { type: String, default: '' },
  narrow: { type: Boolean, default: false },
  boxes: { type: Array, required: true }, // [{ id, col, name, roman, target, colorClass, active, suggested }]
})
defineEmits(['select'])
</script>

<template>
  <div class="group" :class="{ narrow }">
    <div class="group-head mono">
      <span v-if="icon === 'loop'" class="icon">&#8635;</span>
      <span v-else-if="icon === 'no-loop'" class="icon">&#10547;</span>
      {{ title }}
      <span v-if="hint" class="hint">&middot; {{ hint }}</span>
    </div>
    <div class="boxes">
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
        @select="$emit('select', box)"
      />
    </div>
  </div>
</template>

<style scoped>
.group { display: flex; flex-direction: column; flex: 1; min-width: 0; }
.group.narrow { flex: 0.25; }
.group-head {
  display: flex; align-items: center; gap: .4rem;
  font: 700 .66rem/1.2 'IBM Plex Mono', monospace;
  letter-spacing: .06em; color: var(--fg-dim); margin-bottom: .65rem;
  text-transform: uppercase; white-space: nowrap;
}
.group-head .hint { font-weight: 500; opacity: .75; text-transform: none; letter-spacing: 0; }
.group-head .icon { font-size: .95rem; }
.boxes { display: flex; gap: .5rem; }
</style>
