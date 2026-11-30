import * as engine from '../audio/engine'

// Thin reactive-friendly facade over the audio engine. Kept out of Vue's
// reactivity system entirely (it's just functions), since none of this
// needs to be observed or re-rendered on.
export function useAudio() {
  function playChord(instrument, chord, opts) {
    engine.playChord(instrument, chord, opts)
  }

  function preload(instrument) {
    engine.preload(instrument)
  }

  return { playChord, preload }
}
