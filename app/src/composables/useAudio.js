import * as engine from '../audio/engine'

// Thin reactive-friendly facade over the audio engine. Kept out of Vue's
// reactivity system entirely (it's just functions), since none of this
// needs to be observed or re-rendered on.
export function useAudio() {
  function playChord(instrument, chord, opts) {
    engine.playChord(instrument, chord, opts)
  }

  function playProgression(instrument, chords) {
    if (!chords.length) return
    const step = 1.1
    chords.forEach((ch, i) => playChord(instrument, ch, { when: i * step }))
    return step
  }

  function preload(instrument) {
    engine.preload(instrument)
  }

  return { playChord, playProgression, preload }
}
