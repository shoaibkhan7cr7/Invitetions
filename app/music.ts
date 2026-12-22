'use client'
import { useEffect, useRef, useState } from 'react'

export const songs = [
  'Rosewater',
  'First light',
  'Moon garden',
  'Amber sky',
  'Jasmine',
  'Quiet vows',
  'Noor',
  'Golden hour',
  'April rain',
  'Aangan',
  'Chandni',
  'Silk',
  'Forever',
  'No music',
]
const notes = [
  0, 7, 12, 16, 19, 16, 12, 7, 5, 12, 17, 21, 24, 21, 17, 12, 9, 16, 21, 24, 28, 24, 21, 16, 7, 14, 19,
  23, 26, 23, 19, 14,
]
// Render a short, seamless original instrumental loop with overlapping plucked notes.
function compose(ctx: AudioContext, track: number) {
  const beat = 0.34 + (track % 5) * 0.045
  const rate = 24000
  const buffer = ctx.createBuffer(1, Math.round(32 * beat * rate), rate)
  const samples = buffer.getChannelData(0)
  notes.forEach((_, i) => {
    const pitch = notes[(i * (track % 2 ? 3 : 1) + track * 4) % 32]
    const frequency = 130.81 * 2 ** ((pitch + (track % 7)) / 12)
    for (let j = 0; j < rate * 3; j++) {
      const t = j / rate
      const phase = 2 * Math.PI * t * frequency
      const envelope = Math.min(1, t * 32) * Math.exp(-2.2 * t)
      const tone = Math.sin(phase) + 0.26 * Math.sin(phase * 2.002) + 0.1 * Math.sin(phase * 3)
      samples[(Math.round(i * beat * rate) + j) % samples.length] += tone * envelope * 0.16
    }
  })
  return buffer
}
export function useMusic(track: number) {
  const context = useRef<AudioContext | null>(null)
  const [playing, set] = useState(false)
  function stop() {
    void context.current?.close()
    context.current = null
    set(false)
  }
  function play() {
    if (track === 13 || context.current || !window.AudioContext) return
    const ctx = new AudioContext()
    context.current = ctx
    const source = ctx.createBufferSource()
    source.buffer = compose(ctx, track)
    source.loop = true
    source.connect(ctx.destination)
    source.start()
    void ctx.resume().catch(stop)
    set(true)
  }
  useEffect(() => {
    set(false)
    return () => {
      void context.current?.close()
      context.current = null
    }
  }, [track])
  return { playing, stop, play, toggle: playing ? stop : play }
}
