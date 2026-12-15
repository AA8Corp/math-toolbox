import { playStageSound, type StageSound } from '../../../stage/sounds'

export type LabSoundName = Extract<
  StageSound,
  'snap' | 'success' | 'split' | 'pop'
>

/** Fraction lab sounds. The tones live in the shared stage so every tool matches. */
export function playLabSound(name: LabSoundName) {
  playStageSound(name)
}
