import { useEffect, useRef, type RefObject } from 'react'
import { useThree } from '@react-three/fiber'
import type { Object3D } from 'three'
import { attachPieceDrag, type DragTarget, type PlanePoint } from './pointer'

export function PieceDrag({
  rootRef,
  controlsRef,
  resolve,
  onStart,
  onMove,
  onEnd,
  onTap,
  onCancel,
  lockCamera = 'mouse',
}: {
  rootRef: RefObject<Object3D | null>
  controlsRef: RefObject<{ enabled: boolean } | null>
  resolve: (object: Object3D) => DragTarget | null
  onStart: (id: string, point: PlanePoint) => void
  onMove: (id: string, point: PlanePoint) => void
  onEnd: (id: string, point: PlanePoint, moved: boolean) => void
  onTap?: (id: string) => void
  onCancel?: () => void
  lockCamera?: 'mouse' | 'pointer'
}) {
  const { camera, gl } = useThree()
  const handlers = useRef({ resolve, onStart, onMove, onEnd, onTap, onCancel })

  useEffect(() => {
    handlers.current = { resolve, onStart, onMove, onEnd, onTap, onCancel }
  })

  useEffect(() => {
    return attachPieceDrag({
      element: gl.domElement,
      camera,
      getRoot: () => rootRef.current,
      getControls: () => controlsRef.current,
      lockCamera,
      resolve: (object) => handlers.current.resolve(object),
      onStart: (id, point) => handlers.current.onStart(id, point),
      onMove: (id, point) => handlers.current.onMove(id, point),
      onEnd: (id, point, moved) => handlers.current.onEnd(id, point, moved),
      onTap: (id) => handlers.current.onTap?.(id),
      onCancel: () => handlers.current.onCancel?.(),
    })
  }, [camera, controlsRef, gl, lockCamera, rootRef])

  return null
}
