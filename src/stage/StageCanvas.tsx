import type { ReactNode } from 'react'
import { Canvas } from '@react-three/fiber'
import { pixelRatioCap, readDeviceMemory } from './motion'

export function StageCanvas({
  children,
  clearColor,
  camera,
}: {
  children: ReactNode
  clearColor: string
  camera: {
    position: [number, number, number]
    fov: number
    near: number
    far: number
  }
}) {
  return (
    <Canvas
      className="h-full w-full touch-none"
      dpr={[1, pixelRatioCap(readDeviceMemory())]}
      camera={camera}
      gl={{
        antialias: true,
        alpha: false,
        stencil: false,
        powerPreference: 'default',
      }}
      onCreated={({ gl }) => {
        gl.setClearColor(clearColor)
        gl.domElement.style.touchAction = 'none'
        gl.domElement.setAttribute('aria-hidden', 'true')
        gl.domElement.tabIndex = -1
      }}
    >
      {children}
    </Canvas>
  )
}
