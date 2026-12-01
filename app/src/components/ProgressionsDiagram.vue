<script setup>
import { ref, computed, watch } from 'vue'
import ChordGroup from './ChordGroup.vue'
import { useChordState } from '../composables/useChordState'
import { useConnectors, rectOf, markerDefs, arrowPath } from '../composables/useConnectors'
import { useAudio } from '../composables/useAudio'
import { MAIN, MODAL, MODAL_DOM, resolveChord } from '../data/progressions'
import { chordName } from '../data/notes'
import { useI18n } from '../i18n'

const state = useChordState()
const { playChord } = useAudio()
const { t } = useI18n()

const DOM_COLS = new Set(['dom', 'domModal'])
const suggested = computed(() => {
  const sel = state.selection.value
  const none = { main: [], modal: [], dom: [], domModal: [] }
  if (!sel || sel.deck !== 'progressions') return none
  if (sel.col === 'main') {
    const i = MAIN.findIndex((m) => m.id === sel.id)
    const ids = []
    if (i > 0) ids.push(MAIN[i - 1].id)
    if (i < MAIN.length - 1) ids.push(MAIN[i + 1].id)
    return { ...none, main: ids }
  }
  if (sel.col === 'modal') {
    const m = MODAL.find((x) => x.id === sel.id)
    return { ...none, main: m ? [m.pair] : [], modal: MODAL.filter((x) => x.id !== sel.id).map((x) => x.id) }
  }
  if (sel.col === 'dom') return { ...none, main: [sel.id] }
  if (sel.col === 'domModal') return { ...none, modal: [sel.id] }
  return none
})

function boxesFor(col, list) {
  const sel = state.selection.value
  return list.map((item) => {
    const resolved = resolveChord(state.key.value, col, item.id)
    const name = chordName(resolved.root, resolved.qual)
    const isActive = !!(sel && sel.deck === 'progressions' && sel.col === col && sel.id === item.id)
    return {
      id: item.id,
      col,
      name,
      roman: DOM_COLS.has(col) ? 'V7' : item.roman,
      target: DOM_COLS.has(col) ? item.roman : (col === 'modal' ? item.pair : ''),
      colorClass: col === 'domModal' ? 'q-dom' : `q-${col}`,
      active: isActive,
      suggested: suggested.value[col].includes(item.id),
      resolved,
    }
  })
}

const modalBoxes = computed(() => boxesFor('modal', MODAL))
const mainBoxes = computed(() => boxesFor('main', MAIN))
const domBoxes = computed(() => boxesFor('dom', MAIN))
const domModalBoxes = computed(() => boxesFor('domModal', MODAL_DOM))

function handleSelect(box) {
  playChord(state.instrument.value, box.resolved)
  state.select({ deck: 'progressions', col: box.col, id: box.id })
  state.pushChord({
    root: box.resolved.root,
    qual: box.resolved.qual,
    label: box.name,
    roman: box.roman + (DOM_COLS.has(box.col) ? ` → ${box.target}` : ''),
  })
}

const diagramRef = ref(null)
const { viewBox, svgContent, redraw } = useConnectors(diagramRef, buildLines)

// Traced directly from the physical card: each secondary dominant resolves to
// exactly one main chord (one-way). Modal chords swap in for one main chord
// each, and can mix with each other (bidirectional, dashed). Main chords
// chain in sequence (bidirectional, solid).
function buildLines(container, rect) {
  const boxFor = (col, id) => container.querySelector(`.chord-box[data-col="${col}"][data-id="${id}"]`)
  const paths = []

  const mainEls = container.querySelectorAll('[data-group="main"] .chord-box')
  for (let i = 0; i < mainEls.length - 1; i++) {
    const a = rectOf(mainEls[i], rect)
    const b = rectOf(mainEls[i + 1], rect)
    const y = a.y + a.h / 2
    paths.push(`<line x1="${a.x + a.w + 2}" y1="${y}" x2="${b.x - 2}" y2="${y}" stroke="var(--main-c)" stroke-width="2.5" marker-start="url(#arrMain)" marker-end="url(#arrMain)" opacity="0.95"/>`)
  }

  MODAL.forEach((m) => {
    const modalEl = boxFor('modal', m.id)
    const mainEl = boxFor('main', m.pair)
    if (!modalEl || !mainEl) return
    const mo = rectOf(modalEl, rect)
    const mc = rectOf(mainEl, rect)
    paths.push(`<line x1="${mo.x + mo.w / 2}" y1="${mo.y + mo.h + 2}" x2="${mc.x + mc.w / 2}" y2="${mc.y - 2}" stroke="var(--modal-c)" stroke-width="2" stroke-dasharray="4 3" marker-start="url(#arrBi)" marker-end="url(#arrBi)" opacity="0.85"/>`)
  })

  MAIN.forEach((m, i) => {
    const domEl = boxFor('dom', m.id)
    const mainEl = boxFor('main', m.id)
    if (!domEl || !mainEl) return
    const dc = rectOf(domEl, rect)
    const mc = rectOf(mainEl, rect)
    const bow = 0.1 + (i % 2) * 0.08
    paths.push(`<path d="${arrowPath(dc, mc, { bow })}" fill="none" stroke="var(--dom-c)" stroke-width="2" marker-end="url(#arrDom)" opacity="0.9"/>`)
  })

  // Sits above the modal row, so its arrows point down into their target —
  // the mirror image of the dom-of-main arrows just above, which point up.
  MODAL_DOM.forEach((m, i) => {
    const domEl = boxFor('domModal', m.id)
    const modalEl = boxFor('modal', m.id)
    if (!domEl || !modalEl) return
    const dc = rectOf(domEl, rect)
    const mc = rectOf(modalEl, rect)
    const bow = 0.1 + (i % 2) * 0.08
    paths.push(`<path d="${arrowPath(dc, mc, { bow })}" fill="none" stroke="var(--dom-c)" stroke-width="2" marker-end="url(#arrDom)" opacity="0.9"/>`)
  })

  return markerDefs() + paths.join('')
}

watch([() => state.key.value, () => state.selection.value], redraw, { flush: 'post' })
</script>

<template>
  <div class="diagram-scroll">
    <div class="diagram" ref="diagramRef">
      <svg class="connectors" :viewBox="viewBox" v-html="svgContent" aria-hidden="true"></svg>
      <div class="row-group">
        <ChordGroup icon="no-loop" :title="t('groups.dom')" :hint="`${t('groups.dontMix')} · ${t('groups.toModal')}`" :boxes="domModalBoxes" @select="handleSelect" />
      </div>
      <div class="row-group" data-group="modal">
        <ChordGroup icon="loop" :title="t('groups.modal')" :hint="t('groups.mixFreely')" :boxes="modalBoxes" @select="handleSelect" />
      </div>
      <div class="row-group" data-group="main">
        <ChordGroup icon="loop" :title="t('groups.main')" :hint="t('groups.startHere')" :boxes="mainBoxes" @select="handleSelect" />
      </div>
      <div class="row-group">
        <ChordGroup icon="no-loop" :title="t('groups.dom')" :hint="t('groups.dontMix')" :boxes="domBoxes" @select="handleSelect" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.diagram-scroll { overflow-x: auto; padding-bottom: .4rem; }
.diagram {
  position: relative; display: flex; flex-direction: column; gap: 1.1rem; min-width: 600px;
  background: var(--surface); border: 1px solid var(--border); border-radius: 16px;
  padding: 1.4rem 1.6rem 1.6rem;
}
.connectors { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; }
.row-group { display: flex; gap: 1.2rem; position: relative; z-index: 1; }
</style>
