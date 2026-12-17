export type StageSound =
  | 'none'
  | 'snap'
  | 'success'
  | 'split'
  | 'pop'
  | 'flip'
  | 'pair'
  | 'hop'
  | 'drop'
  | 'clear'

let shared: AudioContext | null = null

function audioContext(): AudioContext | null {
  const Ctx =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext
  if (!Ctx) return null
  try {
    if (!shared) shared = new Ctx()
    if (shared.state === 'suspended') void shared.resume()
    return shared
  } catch {
    return null
  }
}

function tone(
  ctx: AudioContext,
  frequency: number,
  start: number,
  duration: number,
  peak: number,
  type: OscillatorType = 'sine',
) {
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(frequency, start)
  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), start + 0.012)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(start)
  osc.stop(start + duration + 0.02)
}

function click(ctx: AudioContext, start: number) {
  const length = Math.max(1, Math.floor(ctx.sampleRate * 0.03))
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < length; i += 1) {
    const env = 1 - i / length
    data[i] = (Math.random() * 2 - 1) * env * env
  }
  const source = ctx.createBufferSource()
  source.buffer = buffer
  const filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 900
  const gain = ctx.createGain()
  gain.gain.value = 0.07
  source.connect(filter)
  filter.connect(gain)
  gain.connect(ctx.destination)
  source.start(start)
}

/** Short sounds made in the browser. No audio files, so the app stays offline. */
export function playStageSound(name: StageSound) {
  if (name === 'none') return
  const ctx = audioContext()
  if (!ctx) return
  const now = ctx.currentTime
  if (name === 'snap') {
    click(ctx, now)
    tone(ctx, 180, now, 0.07, 0.04)
    return
  }
  if (name === 'success') {
    tone(ctx, 523.25, now, 0.14, 0.05)
    tone(ctx, 659.25, now + 0.09, 0.18, 0.05)
    return
  }
  if (name === 'split') {
    tone(ctx, 392, now, 0.07, 0.04)
    tone(ctx, 587, now + 0.05, 0.09, 0.035)
    return
  }
  if (name === 'flip') {
    tone(ctx, 440, now, 0.06, 0.035, 'triangle')
    tone(ctx, 330, now + 0.05, 0.08, 0.03, 'triangle')
    return
  }
  if (name === 'pair') {
    click(ctx, now)
    tone(ctx, 392, now, 0.08, 0.045)
    tone(ctx, 523.25, now + 0.07, 0.16, 0.05)
    return
  }
  if (name === 'hop') {
    tone(ctx, 494, now, 0.06, 0.04)
    tone(ctx, 659, now + 0.05, 0.1, 0.04)
    return
  }
  if (name === 'drop') {
    tone(ctx, 440, now, 0.06, 0.04)
    tone(ctx, 294, now + 0.05, 0.11, 0.04)
    return
  }
  if (name === 'clear') {
    tone(ctx, 349, now, 0.08, 0.035)
    tone(ctx, 262, now + 0.07, 0.12, 0.03)
    return
  }
  tone(ctx, 330, now, 0.08, 0.04)
}
