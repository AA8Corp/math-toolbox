/** Light settle after an object lands. Zero when motion should stay still. */
export function landingBounce(
  elapsedSeconds: number,
  reduceMotion: boolean,
): number {
  if (reduceMotion) return 0
  if (!Number.isFinite(elapsedSeconds) || elapsedSeconds <= 0) return 0
  const duration = 0.45
  if (elapsedSeconds >= duration) return 0
  const t = elapsedSeconds / duration
  return 0.2 * Math.exp(-3.2 * t) * Math.sin(t * Math.PI)
}

/**
 * Cap the canvas pixel ratio. Devices that report 2 GB of memory or less
 * stay at 1 so older Chromebooks and phones are not fill-rate bound.
 */
export function pixelRatioCap(deviceMemory: number | undefined): number {
  if (
    typeof deviceMemory === 'number' &&
    deviceMemory > 0 &&
    deviceMemory <= 2
  ) {
    return 1
  }
  return 1.5
}

export function readDeviceMemory(): number | undefined {
  const nav = navigator as Navigator & { deviceMemory?: number }
  return typeof nav.deviceMemory === 'number' ? nav.deviceMemory : undefined
}
