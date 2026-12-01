import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { getBoxToBoxArrow } from 'perfect-arrows'

// Draws SVG connector arrows over a diagram. `buildLines(container, rect)`
// returns the inner SVG markup (defs + <line> elements); this composable
// just owns the measure/redraw lifecycle (mount, resize, font load).
export function useConnectors(containerRef, buildLines) {
  const viewBox = ref('0 0 0 0')
  const svgContent = ref('')
  let resizeObserver = null

  function redraw() {
    const container = containerRef.value
    if (!container) return
    const rect = container.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    viewBox.value = `0 0 ${rect.width} ${rect.height}`
    svgContent.value = buildLines(container, rect)
  }

  async function scheduleRedraw() {
    await nextTick()
    redraw()
  }

  onMounted(() => {
    scheduleRedraw()
    resizeObserver = new ResizeObserver(() => redraw())
    if (containerRef.value) resizeObserver.observe(containerRef.value)
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(redraw)
  })
  onBeforeUnmount(() => {
    resizeObserver?.disconnect()
  })

  return { viewBox, svgContent, redraw: scheduleRedraw }
}

export function rectOf(el, containerRect) {
  const r = el.getBoundingClientRect()
  return { x: r.left - containerRect.left, y: r.top - containerRect.top, w: r.width, h: r.height }
}

// A curved connector between two boxes (as returned by rectOf), via
// perfect-arrows: it picks which edges to leave/enter on its own, so several
// arrows converging on nearby targets (e.g. Harmonic Minor's secondary
// dominants) read as distinct curves instead of a tangle of straight lines
// that happen to cross.
export function arrowPath(a, b, { bow = 0.15, padStart = 2, padEnd = 6 } = {}) {
  const [sx, sy, cx, cy, ex, ey] = getBoxToBoxArrow(
    a.x, a.y, a.w, a.h,
    b.x, b.y, b.w, b.h,
    { bow, stretch: 0, padStart, padEnd },
  )
  return `M${sx},${sy} Q${cx},${cy} ${ex},${ey}`
}

export function markerDefs() {
  return '<defs>'
    + '<marker id="arrBi" markerWidth="7" markerHeight="7" refX="5.5" refY="3" orient="auto-start-reverse"><path d="M0,0 L6,3 L0,6 Z" fill="var(--modal-c)"/></marker>'
    + '<marker id="arrMain" markerWidth="7" markerHeight="7" refX="5.5" refY="3" orient="auto-start-reverse"><path d="M0,0 L6,3 L0,6 Z" fill="var(--main-c)"/></marker>'
    + '<marker id="arrDom" markerWidth="7" markerHeight="7" refX="5.5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="var(--dom-c)"/></marker>'
    + '</defs>'
}
