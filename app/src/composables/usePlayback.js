import { ref, watch } from 'vue'
import * as engine from '../audio/engine'
import { useChordState } from './useChordState'

// Playback of the built progression, in two modes that share one "current
// chord" (state.playingIndex):
//  - auto: Play runs through the whole progression at a fixed step
//  - step: Next / Previous move one chord at a time and the highlight stays
//    put, so a player can advance at their own pace (keyboard or a Bluetooth
//    page-turner pedal) without taking a hand off the instrument.
// Module-level singletons, like useChordState: one playback for the page.

const STEP_SECONDS = 1.1
const state = useChordState()
const autoPlaying = ref(false)
let timers = []

function clearTimers() {
  timers.forEach(clearTimeout)
  timers = []
}

function stop() {
  clearTimers()
  if (autoPlaying.value) engine.stopAll()
  autoPlaying.value = false
  state.playingIndex.value = -1
}

// Any edit to the progression invalidates the current position. 'sync' so
// that load-then-play (Examples' Load button) stops first, then plays.
watch(() => state.progression.value, stop, { flush: 'sync' })

function playAll() {
  stop()
  const chords = state.progression.value
  if (!chords.length) return
  const instrument = state.instrument.value
  autoPlaying.value = true
  chords.forEach((ch, i) => {
    engine.playChord(instrument, ch, { when: i * STEP_SECONDS })
    timers.push(setTimeout(() => { state.playingIndex.value = i }, i * STEP_SECONDS * 1000))
  })
  timers.push(setTimeout(() => {
    autoPlaying.value = false
    state.playingIndex.value = -1
  }, chords.length * STEP_SECONDS * 1000))
}

function goTo(i) {
  const chords = state.progression.value
  if (!chords.length) return
  // Taking over from auto-play: cut the queued chords, keep the position.
  if (autoPlaying.value) {
    clearTimers()
    engine.stopAll()
    autoPlaying.value = false
  }
  const n = chords.length
  const idx = ((i % n) + n) % n // wraps both ways, so a pedal can loop forever
  state.playingIndex.value = idx
  engine.playChord(state.instrument.value, chords[idx])
}

function next() {
  const cur = state.playingIndex.value
  goTo(cur < 0 ? 0 : cur + 1)
}

function prev() {
  const cur = state.playingIndex.value
  goTo(cur < 0 ? state.progression.value.length - 1 : cur - 1)
}

export function usePlayback() {
  return { autoPlaying, playAll, stop, next, prev, goTo }
}
