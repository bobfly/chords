<script setup>
import { ref, computed, watch } from 'vue'
import ChordGroup from './ChordGroup.vue'
import { useChordState } from '../composables/useChordState'
import { useConnectors, rectOf, markerDefs, arrowPath } from '../composables/useConnectors'
import { useAudio } from '../composables/useAudio'
import { useI18n } from '../i18n'
import { MAIN, MODAL, MODAL_DOM, DOM, GATEWAYS, resolveChord } from '../data/progressions2'

const state = useChordState()
const { playChord } = useAudio()
const { t } = useI18n()

const COLUMNS = 7
const sel = computed(() => {
  const s = state.selection.value
  return s && s.deck === 'progressions2' ? s : null
})

// Where the card's arrows allow you to go next from the selected chord. Only
// restricted moves are hinted; "mix freely" moves within a row aren't, since
// highlighting every box would say nothing.
const DOM_COLS = new Set(['dom', 'domModal'])
const suggested = computed(() => {
  const s = sel.value
  const none = { main: [], modal: [], dom: [], domModal: [] }
  if (!s) return none
  if (s.col === 'dom') return { ...none, main: [s.id] } // resolves only to its target
  if (s.col === 'domModal') return { ...none, modal: [s.id] } // resolves only to its target
  if (s.col === 'modal') {
    return { ...none, main: [...GATEWAYS], modal: MODAL.filter((m) => m.id !== s.id).map((m) => m.id) }
  }
  if (GATEWAYS.includes(s.id)) return { ...none, modal: MODAL.map((m) => m.id) }
  return none
})

function boxesFor(col, list) {
  const sevenths = state.sevenths.value
  return list.map((item) => {
    const resolved = resolveChord(state.key.value, col, item.id, sevenths)
    return {
      id: item.id,
      col,
      colStart: item.col,
      name: resolved.label,
      roman: DOM_COLS.has(col) ? 'V7' : item.roman,
      target: DOM_COLS.has(col) ? item.roman : '',
      colorClass: col === 'domModal' ? 'q-dom' : `q-${col}`,
      active: !!(sel.value && sel.value.col === col && sel.value.id === item.id),
      suggested: suggested.value[col].includes(item.id),
      resolved,
    }
  })
}

const domBoxes = computed(() => boxesFor('dom', DOM))
const mainBoxes = computed(() => boxesFor('main', MAIN))
const modalBoxes = computed(() => boxesFor('modal', MODAL))
const modalDomBoxes = computed(() => boxesFor('domModal', MODAL_DOM))

function handleSelect(box) {
  const r = box.resolved
  playChord(state.instrument.value, r)
  state.select({ deck: 'progressions2', col: box.col, id: box.id })
  state.pushChord({ root: r.root, qual: r.qual, label: r.label, roman: r.roman })
}

const diagramRef = ref(null)
const { viewBox, svgContent, redraw } = useConnectors(diagramRef, buildLines)

// Arrows as printed on the card:
// - each secondary dominant points down to its own target (one-way);
// - I, IV and V connect both ways to a bus over the whole modal row, which
//   then reaches every borrowed chord ("from I, IV and V to any chord").
function buildLines(container, rect) {
  const box = (col, id) => container.querySelector(`.chord-box[data-col="${col}"][data-id="${id}"]`)
  const lines = []
  const line = (x1, y1, x2, y2, attrs) => lines.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${attrs}/>`)
  const DOM_ATTRS = 'stroke="var(--dom-c)" stroke-width="2" marker-end="url(#arrDom)" opacity="0.9"'
  const MODAL_ATTRS = 'stroke="var(--modal-c)" stroke-width="2" stroke-dasharray="4 3" opacity="0.85"'
  const curve = (a, b, bow, attrs) => lines.push(`<path d="${arrowPath(a, b, { bow })}" fill="none" ${attrs}/>`)

  DOM.forEach((m, i) => {
    const d = box('dom', m.id)
    const t = box('main', m.id)
    if (!d || !t) return
    const dr = rectOf(d, rect)
    const tr = rectOf(t, rect)
    curve(dr, tr, 0.1 + (i % 2) * 0.08, DOM_ATTRS)
  })

  // Sits below the modal row (the bus line above it already fills the gap
  // between main and modal), so its arrows point up into their target.
  MODAL_DOM.forEach((m, i) => {
    const d = box('domModal', m.id)
    const t = box('modal', m.id)
    if (!d || !t) return
    const dr = rectOf(d, rect)
    const tr = rectOf(t, rect)
    curve(dr, tr, 0.1 + (i % 2) * 0.08, DOM_ATTRS)
  })

  const modalEls = MODAL.map((m) => box('modal', m.id)).filter(Boolean)
  const gateEls = GATEWAYS.map((id) => box('main', id)).filter(Boolean)
  if (modalEls.length && gateEls.length) {
    const modalRects = modalEls.map((el) => rectOf(el, rect))
    const gateRects = gateEls.map((el) => rectOf(el, rect))
    const modalTop = Math.min(...modalRects.map((r) => r.y))
    const busY = modalTop - 12
    const xs = [...modalRects, ...gateRects].map((r) => r.x + r.w / 2)
    line(Math.min(...xs), busY, Math.max(...xs), busY, MODAL_ATTRS)
    gateRects.forEach((r) => {
      const x = r.x + r.w / 2
      line(x, busY, x, r.y + r.h + 2, `${MODAL_ATTRS} marker-end="url(#arrBi)"`)
    })
    modalRects.forEach((r) => {
      const x = r.x + r.w / 2
      line(x, busY, x, r.y - 2, `${MODAL_ATTRS} marker-end="url(#arrBi)"`)
    })
  }

  return markerDefs() + lines.join('')
}

watch(
  [() => state.key.value, () => state.selection.value, () => state.sevenths.value],
  redraw,
  { flush: 'post' },
)
</script>

<template>
  <!-- The switch lives outside the horizontally scrolling diagram so it stays
       on screen on phones, where the diagram is wider than the viewport. -->
  <div class="diagram-wrap2">
    <button
      class="sevenths mono"
      :aria-pressed="state.sevenths.value"
      :title="t('sevenths.title')"
      @click="state.setSevenths(!state.sevenths.value)"
    >
      <span class="switch" aria-hidden="true"><span class="knob"></span></span>
      +7 {{ t('sevenths.label') }}
    </button>
  <div class="diagram-scroll">
    <div class="diagram" ref="diagramRef">
      <svg class="connectors" :viewBox="viewBox" v-html="svgContent" aria-hidden="true"></svg>

      <div class="row-group" data-group="dom">
        <ChordGroup
          icon="no-loop" :title="t('groups.dom')" :hint="`${t('groups.dontMix')} · ${t('groups.fromAnyMain')}`"
          :columns="COLUMNS" :boxes="domBoxes" @select="handleSelect"
        />
      </div>
      <div class="row-group" data-group="main">
        <ChordGroup
          icon="loop" :title="t('groups.main')" :hint="`${t('groups.startHere')} · ${t('groups.mixFreely')}`"
          :columns="COLUMNS" head-position="below" :boxes="mainBoxes" @select="handleSelect"
        />
      </div>
      <div class="row-group" data-group="modal">
        <ChordGroup
          icon="loop" :title="t('groups.modal')" :hint="`${t('groups.mixFreely')} · ${t('groups.viaPrimary')}`"
          :columns="COLUMNS" head-position="below" :boxes="modalBoxes" @select="handleSelect"
        />
      </div>
      <div class="row-group" data-group="dom-modal">
        <ChordGroup
          icon="no-loop" :title="t('groups.dom')" :hint="`${t('groups.dontMix')} · ${t('groups.toModal')}`"
          :columns="COLUMNS" :boxes="modalDomBoxes" @select="handleSelect"
        />
      </div>
    </div>
  </div>
  </div>
</template>

<style scoped>
.diagram-wrap2 { position: relative; }
.diagram-scroll { overflow-x: auto; padding-bottom: .4rem; }
.diagram {
  position: relative; display: flex; flex-direction: column; gap: 1.6rem; min-width: 640px;
  background: var(--surface); border: 1px solid var(--border); border-radius: 16px;
  padding: 1.4rem 1.6rem 1.3rem;
}
.connectors { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; }
.row-group { display: flex; gap: 1.2rem; position: relative; z-index: 1; }
.row-group[data-group="main"] { margin-top: -.3rem; }

.sevenths {
  position: absolute; top: .85rem; right: 1rem; z-index: 3;
  display: flex; align-items: center; gap: .45rem;
  font-size: .72rem; font-weight: 700; letter-spacing: .04em; color: var(--fg-dim);
  background: var(--surface-2); border: 1px solid var(--border); border-radius: 999px;
  padding: .22rem .65rem .22rem .3rem; cursor: pointer;
}
@media (max-width: 760px) {
  .sevenths { position: static; width: fit-content; margin: 0 0 .5rem auto; }
}
.sevenths:hover { border-color: var(--accent); color: var(--fg); }
.sevenths:focus-visible { outline: 2px solid var(--focus); outline-offset: 2px; }
.sevenths[aria-pressed="true"] { color: var(--fg); border-color: var(--accent); }
.switch {
  width: 26px; height: 15px; border-radius: 999px; background: var(--border); position: relative;
  transition: background-color .15s;
}
.knob {
  position: absolute; top: 2px; left: 2px; width: 11px; height: 11px; border-radius: 50%;
  background: var(--fg); transition: transform .15s;
}
.sevenths[aria-pressed="true"] .switch { background: var(--accent); }
.sevenths[aria-pressed="true"] .knob { transform: translateX(11px); background: #1a1205; }
</style>
