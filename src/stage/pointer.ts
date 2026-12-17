import {
  Plane,
  Raycaster,
  Vector2,
  Vector3,
  type Camera,
  type Object3D,
} from 'three'

export interface PlanePoint {
  x: number
  y: number
  z: number
}

export interface DragTarget {
  id: string
  draggable: boolean
}

export interface PieceDragOptions {
  element: HTMLElement
  camera: Camera
  getRoot: () => Object3D | null
  getControls: () => { enabled: boolean } | null
  /** y of the drag plane. The table top is 0. */
  planeY?: number
  moveSlop?: number
  /**
   * `mouse` locks the camera only for a mouse drag, so a second finger can
   * still orbit. `pointer` also locks during a touch drag, which a one-finger
   * pan (the number line) would otherwise steal.
   */
  lockCamera?: 'mouse' | 'pointer'
  resolve: (object: Object3D) => DragTarget | null
  onStart: (id: string, point: PlanePoint) => void
  onMove: (id: string, point: PlanePoint) => void
  onEnd: (id: string, point: PlanePoint, moved: boolean) => void
  onTap?: (id: string) => void
  onCancel?: () => void
}

function copyPoint(point: Vector3): PlanePoint {
  return { x: point.x, y: point.y, z: point.z }
}

/**
 * One finger drags a piece. Two fingers are left to OrbitControls (pinch zoom
 * and orbit). Touch moves on the canvas do not scroll the page, and Safari
 * gesture events do not zoom the page.
 */
export function attachPieceDrag(options: PieceDragOptions): () => void {
  const {
    element,
    camera,
    getRoot,
    getControls,
    resolve,
    onStart,
    onMove,
    onEnd,
    onTap,
    onCancel,
  } = options
  const planeY = options.planeY ?? 0
  const moveSlop = options.moveSlop ?? 8
  const lockCamera = options.lockCamera ?? 'mouse'

  const pointers = new Set<number>()
  const raycaster = new Raycaster()
  const pointer = new Vector2()
  const hit = new Vector3()
  const plane = new Plane(new Vector3(0, 1, 0), -planeY)

  let drag: {
    id: string
    pointerId: number
    sx: number
    sy: number
    moved: boolean
    point: PlanePoint
  } | null = null
  let tap: {
    id: string
    pointerId: number
    sx: number
    sy: number
  } | null = null

  const setControls = (enabled: boolean) => {
    const controls = getControls()
    if (controls) controls.enabled = enabled
  }

  const ndc = (event: PointerEvent) => {
    const rect = element.getBoundingClientRect()
    const width = rect.width || 1
    const height = rect.height || 1
    pointer.set(
      ((event.clientX - rect.left) / width) * 2 - 1,
      -((event.clientY - rect.top) / height) * 2 + 1,
    )
  }

  const pointOnPlane = (event: PointerEvent): PlanePoint | null => {
    ndc(event)
    camera.updateMatrixWorld()
    raycaster.setFromCamera(pointer, camera)
    return raycaster.ray.intersectPlane(plane, hit) ? copyPoint(hit) : null
  }

  const targetUnder = (event: PointerEvent): DragTarget | null => {
    const root = getRoot()
    if (!root) return null
    ndc(event)
    camera.updateMatrixWorld()
    raycaster.setFromCamera(pointer, camera)
    const hits = raycaster.intersectObject(root, true)
    for (const item of hits) {
      let current: Object3D | null = item.object
      while (current) {
        const found = resolve(current)
        if (found) return found
        current = current.parent
      }
    }
    return null
  }

  const shouldLock = (event: PointerEvent) =>
    lockCamera === 'pointer' || event.pointerType !== 'touch'

  const cancelGesture = () => {
    drag = null
    tap = null
    setControls(true)
    onCancel?.()
  }

  const onDown = (event: PointerEvent) => {
    pointers.add(event.pointerId)
    if (pointers.size >= 2) {
      cancelGesture()
      return
    }
    if (event.pointerType === 'mouse' && event.button !== 0) return
    const target = targetUnder(event)
    if (!target) return
    const point = pointOnPlane(event)
    if (!point) return
    if (shouldLock(event)) {
      event.stopPropagation()
      setControls(false)
    }
    if (!target.draggable) {
      tap = {
        id: target.id,
        pointerId: event.pointerId,
        sx: event.clientX,
        sy: event.clientY,
      }
      return
    }
    drag = {
      id: target.id,
      pointerId: event.pointerId,
      sx: event.clientX,
      sy: event.clientY,
      moved: false,
      point,
    }
    onStart(target.id, point)
  }

  const onPointerMove = (event: PointerEvent) => {
    if (!drag || event.pointerId !== drag.pointerId) return
    if (Math.hypot(event.clientX - drag.sx, event.clientY - drag.sy) > moveSlop)
      drag.moved = true
    const point = pointOnPlane(event)
    if (!point) return
    drag.point = point
    if (!drag.moved) return
    onMove(drag.id, point)
  }

  const onUp = (event: PointerEvent) => {
    pointers.delete(event.pointerId)
    if (tap && event.pointerId === tap.pointerId) {
      const pending = tap
      tap = null
      const moved =
        Math.hypot(event.clientX - pending.sx, event.clientY - pending.sy) >
        moveSlop
      setControls(true)
      if (!moved) onTap?.(pending.id)
      return
    }
    if (!drag || event.pointerId !== drag.pointerId) return
    const finished = drag
    drag = null
    setControls(true)
    onEnd(finished.id, finished.point, finished.moved)
  }

  const onCancelPointer = (event: PointerEvent) => {
    pointers.delete(event.pointerId)
    if (
      (drag && event.pointerId === drag.pointerId) ||
      (tap && event.pointerId === tap.pointerId)
    ) {
      cancelGesture()
    }
  }

  const stopTouch = (event: TouchEvent) => {
    event.preventDefault()
  }
  const stopGesture = (event: Event) => {
    event.preventDefault()
  }

  element.addEventListener('pointerdown', onDown, true)
  window.addEventListener('pointermove', onPointerMove)
  window.addEventListener('pointerup', onUp)
  window.addEventListener('pointercancel', onCancelPointer)
  element.addEventListener('touchmove', stopTouch, { passive: false })
  element.addEventListener('gesturestart', stopGesture)
  element.addEventListener('gesturechange', stopGesture)
  element.addEventListener('contextmenu', stopGesture)

  return () => {
    element.removeEventListener('pointerdown', onDown, true)
    window.removeEventListener('pointermove', onPointerMove)
    window.removeEventListener('pointerup', onUp)
    window.removeEventListener('pointercancel', onCancelPointer)
    element.removeEventListener('touchmove', stopTouch)
    element.removeEventListener('gesturestart', stopGesture)
    element.removeEventListener('gesturechange', stopGesture)
    element.removeEventListener('contextmenu', stopGesture)
  }
}
