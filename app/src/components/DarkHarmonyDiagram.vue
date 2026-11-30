<script setup>
import { ref, computed, watch } from 'vue'
import ChordGroup from './ChordGroup.vue'
import { useChordState } from '../composables/useChordState'
import { useConnectors, rectOf, markerDefs } from '../composables/useConnectors'
import { useAudio } from '../composables/useAudio'
import { useI18n } from '../i18n'
import { MAIN, SEC_DIM_V, SEC_DIM_IVVI, resolveChord } from '../data/darkHarmony'

const state = useChordState()
const { playChord } = useAudio()
const { t } = useI18n()

function isDH(sel) {
  return sel && sel.deck === 'darkharmony'
}

const mainBoxes = computed(() => {
  const sel = state.selection.value
  return MAIN.map((m) => {
    const resolved = resolveChord(state.key.value, { kind: 'main', id: m.id })
    const active = !!(isDH(sel) && sel.kind === 'main' && sel.id === m.id)
    let suggestedBox = false
    if (isDH(sel)) {
      if (sel.kind === 'secv' && m.id === 'v') suggestedBox = true
      if (sel.kind === 'neapolitan' && m.id === 'v') suggestedBox = true
      if (sel.kind === 'seciv' && (m.id === 'iv' || m.id === 'bVI')) suggestedBox = true
    }
    return { id: m.id, col: 'main', name: resolved.label, roman: m.roman, target: '', colorClass: 'q-main', active, suggested: suggestedBox, resolved }
  })
})

const neapolitanBoxes = computed(() => {
  const sel = state.selection.value
  const resolved = resolveChord(state.key.value, { kind: 'neapolitan' })
  const active = !!(isDH(sel) && sel.kind === 'neapolitan')
  const suggestedBox = !!(isDH(sel) && sel.kind === 'main' && sel.id === 'v')
  return [{ id: 'bII', col: 'neapolitan', name: resolved.label, roman: 'bII', target: 'v', colorClass: 'q-modal', active, suggested: suggestedBox, resolved }]
})

function secGroupBoxes(kind, group) {
  const sel = state.selection.value
  return group.roots.map((_, index) => {
    const id = `${kind}${index}`
    const resolved = resolveChord(state.key.value, { kind, index })
    const active = !!(isDH(sel) && sel.kind === kind && sel.id === id)
    let suggestedBox = false
    if (isDH(sel) && sel.kind === 'main') {
      if (kind === 'secv' && sel.id === 'v') suggestedBox = true
      if (kind === 'seciv' && (sel.id === 'iv' || sel.id === 'bVI')) suggestedBox = true
    }
    return { id, col: kind, name: resolved.label, roman: '', target: group.targets.join(', '), colorClass: 'q-modal', active, suggested: suggestedBox, resolved }
  })
}
const secVBoxes = computed(() => secGroupBoxes('secv', SEC_DIM_V))
const secIvBoxes = computed(() => secGroupBoxes('seciv', SEC_DIM_IVVI))

function handleSelect(box) {
  playChord(state.instrument.value, box.resolved)
  state.select({ deck: 'darkharmony', kind: box.col, id: box.id })
  state.pushChord({ root: box.resolved.root, qual: box.resolved.qual, label: box.resolved.label, roman: box.resolved.roman })
}

const diagramRef = ref(null)
const { viewBox, svgContent, redraw } = useConnectors(diagramRef, buildLines)

// Traced from the physical card: the secondary-diminished-v group and the
// Neapolitan both resolve to v (one shared arrow). The secondary-diminished
// group below resolves up to either iv or bVI (two arrows from one group).
function buildLines(container, rect) {
  const paths = []
  const topCombined = container.querySelector('[data-group="top-combined"]')
  const secIvWrap = container.querySelector('[data-group="sec-iv"] .boxes')
  const vBox = container.querySelector('.chord-box[data-col="main"][data-id="v"]')
  const ivBox = container.querySelector('.chord-box[data-col="main"][data-id="iv"]')
  const bviBox = container.querySelector('.chord-box[data-col="main"][data-id="bVI"]')

  function connect(x1, y1, x2, y2) {
    paths.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--modal-c)" stroke-width="2" stroke-dasharray="4 3" marker-start="url(#arrBi)" marker-end="url(#arrBi)" opacity="0.85"/>`)
  }

  if (topCombined && vBox) {
    const tc = rectOf(topCombined, rect)
    const vr = rectOf(vBox, rect)
    connect(tc.x + tc.w / 2, tc.y + tc.h + 2, vr.x + vr.w / 2, vr.y - 2)
  }
  if (secIvWrap && ivBox) {
    const sw = rectOf(secIvWrap, rect)
    const ir = rectOf(ivBox, rect)
    connect(sw.x + sw.w / 2, sw.y - 2, ir.x + ir.w / 2, ir.y + ir.h + 2)
  }
  if (secIvWrap && bviBox) {
    const sw = rectOf(secIvWrap, rect)
    const br = rectOf(bviBox, rect)
    connect(sw.x + sw.w / 2, sw.y - 2, br.x + br.w / 2, br.y + br.h + 2)
  }

  return markerDefs() + paths.join('')
}

watch([() => state.key.value, () => state.selection.value], redraw, { flush: 'post' })
</script>

<template>
  <div class="diagram-scroll">
    <div class="diagram" ref="diagramRef">
      <svg class="connectors" :viewBox="viewBox" v-html="svgContent" aria-hidden="true"></svg>
      <div class="row-group" data-group="top-combined">
        <ChordGroup icon="loop" :title="t('groups.secDim')" hint="&rarr; v" :boxes="secVBoxes" @select="handleSelect" />
        <ChordGroup :title="t('groups.neapolitan')" hint="&rarr; v" narrow :boxes="neapolitanBoxes" @select="handleSelect" />
      </div>
      <div class="row-group" data-group="main">
        <ChordGroup icon="loop" :title="t('groups.main')" :hint="`${t('groups.startHere')} · ${t('groups.mixFreely')}`" :boxes="mainBoxes" @select="handleSelect" />
      </div>
      <div class="row-group" data-group="sec-iv">
        <ChordGroup icon="loop" :title="t('groups.secDim')" hint="&rarr; iv, bVI" :boxes="secIvBoxes" @select="handleSelect" />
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
