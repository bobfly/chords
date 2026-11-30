<script setup>
import { computed } from 'vue'

// Renders text with ♭ / ♯ wrapped in a span so the music signs can be sized
// to sit with the letters (the .acc rules live in style.css). Text without
// signs renders as-is, with no extra elements.
const props = defineProps({ text: { type: String, default: '' } })
const parts = computed(() => (props.text || '').split(/([♭♯])/).filter(Boolean))
</script>

<template>
  <template v-for="(part, i) in parts" :key="i">
    <span v-if="part === '♭' || part === '♯'" class="acc" :class="{ sharp: part === '♯' }">{{ part }}</span>
    <template v-else>{{ part }}</template>
  </template>
</template>
