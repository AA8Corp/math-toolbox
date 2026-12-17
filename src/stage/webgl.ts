/** True when this browser can draw a WebGL scene. Unit tests stay on the 2D path. */
export function canvasWebGLAvailable(): boolean {
  if (import.meta.env.MODE === 'test') return false
  try {
    const canvas = document.createElement('canvas')
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'))
  } catch {
    return false
  }
}
