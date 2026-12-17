import { TOUCH } from 'three'

/**
 * One finger is not a camera gesture. The one-finger switch only handles
 * rotate and pan, so DOLLY_ROTATE makes a single finger do nothing and leaves
 * it free to drag a piece. Two fingers pinch-zoom and orbit the scene.
 */
export const orbitTouches = {
  ONE: TOUCH.DOLLY_ROTATE,
  TWO: TOUCH.DOLLY_ROTATE,
} as const

/**
 * One finger slides the scene (a long number line). Two fingers still
 * pinch-zoom and orbit. A drag that starts on a piece locks the camera.
 */
export const panTouches = {
  ONE: TOUCH.PAN,
  TWO: TOUCH.DOLLY_ROTATE,
} as const
