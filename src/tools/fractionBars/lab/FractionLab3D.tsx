import { useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei/core/OrbitControls.js'
import { RoundedBox } from '@react-three/drei/core/RoundedBox.js'
import {
  Plane,
  Raycaster,
  TOUCH,
  Vector2,
  Vector3,
  type Group,
  type MeshStandardMaterial,
  type Object3D,
} from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import {
  dragPreview,
  focusComparison,
  matchedPieceIds,
  pieceSpan,
  type LabGap,
  type LabPiece,
} from './fractionLab'
import {
  BLOCK_DEPTH,
  BLOCK_HEIGHT,
  CELL_SIZE,
  cellAtWorld,
  laneFromWorld,
  worldX,
  worldZ,
} from './layout'
import { landingBounce, pixelRatioCap } from './motion'
import { denomStyle } from './palette'
import { blobTexture, blockLabelTexture, tableGrainTexture } from './textures'

function ignoreRaycast() {
  // Shadows, the table, and the gap marker are not blocks you can pick up.
}

function readDeviceMemory(): number | undefined {
  const nav = navigator as Navigator & { deviceMemory?: number }
  return typeof nav.deviceMemory === 'number' ? nav.deviceMemory : undefined
}

function TileMaterial({
  color,
  matched,
  selected,
  reduceMotion,
}: {
  color: string
  matched: boolean
  selected: boolean
  reduceMotion: boolean
}) {
  const ref = useRef<MeshStandardMaterial>(null)
  useFrame(({ clock }) => {
    const material = ref.current
    if (!material) return
    if (matched) {
      material.emissive.set('#fde68a')
      material.emissiveIntensity = reduceMotion
        ? 0.55
        : 0.5 + Math.sin(clock.elapsedTime * 3) * 0.18
      return
    }
    if (selected) {
      material.emissive.set('#ddd6fe')
      material.emissiveIntensity = 0.24
      return
    }
    material.emissive.set('#000000')
    material.emissiveIntensity = 0
  })
  return (
    <meshStandardMaterial
      ref={ref}
      color={color}
      roughness={0.4}
      metalness={0.05}
      emissive="#000000"
    />
  )
}

function BlockView({
  piece,
  lifted,
  matched,
  selected,
  reduceMotion,
}: {
  piece: LabPiece
  lifted: boolean
  matched: boolean
  selected: boolean
  reduceMotion: boolean
}) {
  const span = pieceSpan(piece.denominator)
  const length = Math.max(span * CELL_SIZE, 0.08)
  const style = denomStyle(piece.denominator)
  const group = useRef<Group>(null)
  const elapsed = useRef(1)
  const settleKey = `${piece.x}:${piece.z}:${piece.level}:${lifted}`
  const label =
    length >= 0.69 ? blockLabelTexture(piece.denominator, style.ink) : null
  const radius = Math.min(0.055, length * 0.22, BLOCK_HEIGHT * 0.2)
  const x = worldX(piece.x, span)
  const z = worldZ(piece.z)
  const baseY = BLOCK_HEIGHT / 2 + piece.level * BLOCK_HEIGHT + 0.012

  useEffect(() => {
    if (!lifted) elapsed.current = 0
  }, [settleKey, lifted])

  useFrame((_, delta) => {
    const node = group.current
    if (!node) return
    if (lifted) {
      node.position.set(x, baseY + (reduceMotion ? 0.12 : 0.58), z)
      node.rotation.z = reduceMotion ? 0 : 0.12
      node.rotation.x = reduceMotion ? 0 : -0.05
      return
    }
    elapsed.current += delta
    node.position.set(
      x,
      baseY + landingBounce(elapsed.current, reduceMotion),
      z,
    )
    node.rotation.z = 0
    node.rotation.x = 0
  })

  return (
    <group>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[x, 0.02, z]}
        raycast={ignoreRaycast}
        scale={lifted ? 0.82 : 1}
      >
        <planeGeometry
          args={[Math.max(length * 0.9, 0.36), BLOCK_DEPTH * 0.72]}
        />
        <meshBasicMaterial
          map={blobTexture()}
          transparent
          depthWrite={false}
          opacity={lifted ? 0.35 : piece.level === 0 ? 0.9 : 0.28}
          toneMapped={false}
        />
      </mesh>
      <group
        ref={group}
        position={[x, baseY, z]}
        userData={{ pieceId: piece.id }}
      >
        <RoundedBox
          args={[length, BLOCK_HEIGHT, BLOCK_DEPTH]}
          radius={radius}
          smoothness={3}
          userData={{ pieceId: piece.id }}
        >
          <TileMaterial
            color={style.fill}
            matched={matched}
            selected={selected}
            reduceMotion={reduceMotion}
          />
        </RoundedBox>
        {label ? (
          <mesh
            position={[0, BLOCK_HEIGHT / 2 + 0.012, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            renderOrder={2}
          >
            <planeGeometry args={[Math.min(length * 0.62, 1.2), 0.34]} />
            <meshBasicMaterial
              map={label}
              transparent
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
        ) : null}
      </group>
    </group>
  )
}

function GapMarker({ gap }: { gap: LabGap }) {
  const length = Math.max(gap.cells * CELL_SIZE, 0.06)
  const x = worldX(gap.x, gap.cells)
  const z = worldZ(gap.lane)
  const more = gap.kind === 'more'
  const y = more
    ? BLOCK_HEIGHT * (gap.level + 1) + 0.05
    : BLOCK_HEIGHT / 2 + gap.level * BLOCK_HEIGHT + 0.012
  const color = more ? '#f59e0b' : '#7c3aed'
  return (
    <mesh position={[x, y, z]} raycast={ignoreRaycast}>
      <boxGeometry
        args={[length, more ? 0.07 : BLOCK_HEIGHT * 0.9, BLOCK_DEPTH * 0.9]}
      />
      <meshStandardMaterial
        color={color}
        transparent
        opacity={more ? 0.9 : 0.4}
        emissive={color}
        emissiveIntensity={0.35}
        roughness={0.45}
        depthWrite={false}
      />
    </mesh>
  )
}

function Room() {
  const grain = useMemo(() => tableGrainTexture(), [])
  const shadow = useMemo(() => blobTexture(), [])
  return (
    <group>
      <hemisphereLight color="#fff8ef" groundColor="#d8b4fe" intensity={0.7} />
      <ambientLight intensity={0.28} />
      <directionalLight
        position={[4.2, 8.5, 3.2]}
        intensity={1.35}
        color="#fff7ed"
      />
      <directionalLight
        position={[-5, 3.5, -2]}
        intensity={0.42}
        color="#e0e7ff"
      />
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.48, 0]}
        raycast={ignoreRaycast}
      >
        <circleGeometry args={[18, 48]} />
        <meshStandardMaterial color="#efe8ff" roughness={1} />
      </mesh>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.45, 0.15]}
        raycast={ignoreRaycast}
      >
        <planeGeometry args={[8.6, 4.8]} />
        <meshBasicMaterial
          map={shadow}
          transparent
          depthWrite={false}
          opacity={0.8}
        />
      </mesh>
      <RoundedBox
        args={[12.8, 0.4, 7.15]}
        radius={0.16}
        smoothness={2}
        position={[0, -0.2, 0]}
        raycast={ignoreRaycast}
      >
        <meshStandardMaterial color="#d4c4fb" roughness={0.88} />
      </RoundedBox>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.006, 0]}
        raycast={ignoreRaycast}
      >
        <planeGeometry args={[12.15, 6.5]} />
        <meshStandardMaterial map={grain} roughness={0.94} />
      </mesh>
    </group>
  )
}

function Gestures({
  pieces,
  blocksRef,
  controlsRef,
  onSelect,
  onPlace,
  setPreview,
  setLiftedId,
}: {
  pieces: LabPiece[]
  blocksRef: RefObject<Group | null>
  controlsRef: RefObject<OrbitControlsImpl | null>
  onSelect: (id: string) => void
  onPlace: (id: string, x: number, z: number) => void
  setPreview: (pieces: LabPiece[] | null) => void
  setLiftedId: (id: string | null) => void
}) {
  const { camera, gl } = useThree()
  const piecesRef = useRef(pieces)
  const onSelectRef = useRef(onSelect)
  const onPlaceRef = useRef(onPlace)

  useEffect(() => {
    piecesRef.current = pieces
    onSelectRef.current = onSelect
    onPlaceRef.current = onPlace
  }, [onPlace, onSelect, pieces])

  useEffect(() => {
    const el = gl.domElement
    const pointers = new Set<number>()
    const raycaster = new Raycaster()
    const pointer = new Vector2()
    const hit = new Vector3()
    const plane = new Plane(new Vector3(0, 1, 0), 0)
    let drag: {
      id: string
      pointerId: number
      sx: number
      sy: number
      moved: boolean
      offset: number
      laneOffset: number
      rawX: number
      rawZ: number
    } | null = null

    const pieceIdFrom = (object: Object3D): string | null => {
      let current: Object3D | null = object
      while (current) {
        if (typeof current.userData.pieceId === 'string')
          return current.userData.pieceId
        current = current.parent
      }
      return null
    }

    const ndc = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect()
      pointer.set(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1,
      )
    }

    const pieceUnder = (event: PointerEvent): string | null => {
      const root = blocksRef.current
      if (!root) return null
      ndc(event)
      camera.updateMatrixWorld()
      raycaster.setFromCamera(pointer, camera)
      const hits = raycaster.intersectObject(root, true)
      for (const item of hits) {
        const id = pieceIdFrom(item.object)
        if (id) return id
      }
      return null
    }

    const pointOnTable = (event: PointerEvent): Vector3 | null => {
      ndc(event)
      camera.updateMatrixWorld()
      raycaster.setFromCamera(pointer, camera)
      return raycaster.ray.intersectPlane(plane, hit) ? hit : null
    }

    const endDrag = (commit: boolean) => {
      const active = drag
      drag = null
      setPreview(null)
      setLiftedId(null)
      if (controlsRef.current) controlsRef.current.enabled = true
      if (commit && active?.moved)
        onPlaceRef.current(active.id, active.rawX, active.rawZ)
    }

    const onDown = (event: PointerEvent) => {
      pointers.add(event.pointerId)
      if (pointers.size >= 2) {
        drag = null
        setPreview(null)
        setLiftedId(null)
        if (controlsRef.current) controlsRef.current.enabled = true
        return
      }
      if (event.pointerType === 'mouse' && event.button !== 0) return
      const id = pieceUnder(event)
      if (!id) return
      const piece = piecesRef.current.find((item) => item.id === id)
      const point = pointOnTable(event)
      if (!piece || !point) return
      if (event.pointerType !== 'touch') {
        event.stopPropagation()
        if (controlsRef.current) controlsRef.current.enabled = false
      }
      onSelectRef.current(id)
      drag = {
        id,
        pointerId: event.pointerId,
        sx: event.clientX,
        sy: event.clientY,
        moved: false,
        offset: cellAtWorld(point.x) - piece.x,
        laneOffset: laneFromWorld(point.z) - piece.z,
        rawX: piece.x,
        rawZ: piece.z,
      }
    }

    const onMove = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.pointerId) return
      if (Math.hypot(event.clientX - drag.sx, event.clientY - drag.sy) > 8)
        drag.moved = true
      if (!drag.moved) return
      const point = pointOnTable(event)
      if (!point) return
      drag.rawX = cellAtWorld(point.x) - drag.offset
      drag.rawZ = laneFromWorld(point.z) - drag.laneOffset
      setLiftedId(drag.id)
      setPreview(dragPreview(piecesRef.current, drag.id, drag.rawX, drag.rawZ))
    }

    const onUp = (event: PointerEvent) => {
      pointers.delete(event.pointerId)
      if (drag && event.pointerId === drag.pointerId) endDrag(true)
    }

    const onCancel = (event: PointerEvent) => {
      pointers.delete(event.pointerId)
      if (drag && event.pointerId === drag.pointerId) endDrag(false)
    }

    const stopTouch = (event: TouchEvent) => {
      event.preventDefault()
    }
    const stopGesture = (event: Event) => {
      event.preventDefault()
    }

    el.addEventListener('pointerdown', onDown, true)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onCancel)
    el.addEventListener('touchmove', stopTouch, { passive: false })
    el.addEventListener('gesturestart', stopGesture)
    el.addEventListener('gesturechange', stopGesture)
    el.addEventListener('contextmenu', stopGesture)
    return () => {
      el.removeEventListener('pointerdown', onDown, true)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onCancel)
      el.removeEventListener('touchmove', stopTouch)
      el.removeEventListener('gesturestart', stopGesture)
      el.removeEventListener('gesturechange', stopGesture)
      el.removeEventListener('contextmenu', stopGesture)
    }
  }, [blocksRef, camera, controlsRef, gl, setLiftedId, setPreview])

  return null
}

function Scene({
  pieces,
  selectedId,
  reduceMotion,
  onSelect,
  onPlace,
}: {
  pieces: LabPiece[]
  selectedId: string | null
  reduceMotion: boolean
  onSelect: (id: string) => void
  onPlace: (id: string, x: number, z: number) => void
}) {
  const blocksRef = useRef<Group>(null)
  const controlsRef = useRef<OrbitControlsImpl>(null)
  const [preview, setPreview] = useState<LabPiece[] | null>(null)
  const [liftedId, setLiftedId] = useState<string | null>(null)
  const shown = preview ?? pieces
  const matched = useMemo(() => matchedPieceIds(shown), [shown])
  const gap = focusComparison(shown, liftedId ?? selectedId)?.gap ?? null

  return (
    <>
      <color attach="background" args={['#efe8ff']} />
      <fog attach="fog" args={['#efe8ff', 14, 28]} />
      <Room />
      <group ref={blocksRef}>
        {shown.map((piece) => (
          <BlockView
            key={piece.id}
            piece={piece}
            lifted={piece.id === liftedId}
            matched={matched.has(piece.id)}
            selected={piece.id === selectedId}
            reduceMotion={reduceMotion}
          />
        ))}
      </group>
      {gap ? <GapMarker gap={gap} /> : null}
      <OrbitControls
        ref={controlsRef}
        makeDefault
        enablePan={false}
        enableDamping
        dampingFactor={0.12}
        rotateSpeed={0.75}
        zoomSpeed={0.65}
        minDistance={3.6}
        maxDistance={12}
        minPolarAngle={0.38}
        maxPolarAngle={1.18}
        minAzimuthAngle={-1.05}
        maxAzimuthAngle={1.05}
        target={[0, 0.2, 0]}
        touches={{
          // One finger is not a camera gesture. The one-finger switch only
          // handles rotate and pan, so this value makes a single finger do nothing.
          ONE: TOUCH.DOLLY_ROTATE,
          TWO: TOUCH.DOLLY_ROTATE,
        }}
      />
      <Gestures
        pieces={pieces}
        blocksRef={blocksRef}
        controlsRef={controlsRef}
        onSelect={onSelect}
        onPlace={onPlace}
        setPreview={setPreview}
        setLiftedId={setLiftedId}
      />
    </>
  )
}

export function FractionLab3D({
  pieces,
  selectedId,
  reduceMotion,
  onSelect,
  onPlace,
}: {
  pieces: LabPiece[]
  selectedId: string | null
  reduceMotion: boolean
  onSelect: (id: string) => void
  onPlace: (id: string, x: number, z: number) => void
}) {
  return (
    <Canvas
      className="h-full w-full touch-none"
      dpr={[1, pixelRatioCap(readDeviceMemory())]}
      camera={{ position: [0.35, 3.7, 5.7], fov: 40, near: 0.1, far: 40 }}
      gl={{
        antialias: true,
        alpha: false,
        stencil: false,
        powerPreference: 'default',
      }}
      onCreated={({ gl }) => {
        gl.setClearColor('#efe8ff')
        gl.domElement.style.touchAction = 'none'
        gl.domElement.setAttribute('aria-hidden', 'true')
        gl.domElement.tabIndex = -1
      }}
    >
      <Scene
        pieces={pieces}
        selectedId={selectedId}
        reduceMotion={reduceMotion}
        onSelect={onSelect}
        onPlace={onPlace}
      />
    </Canvas>
  )
}
