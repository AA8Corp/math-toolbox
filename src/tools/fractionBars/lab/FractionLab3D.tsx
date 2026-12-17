import { useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei/core/OrbitControls.js'
import { RoundedBox } from '@react-three/drei/core/RoundedBox.js'
import { type Group, type MeshPhysicalMaterial } from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { ToyLights } from '../../../stage/lights'
import { orbitTouches } from '../../../stage/orbit'
import { PieceDrag } from '../../../stage/PieceDrag'
import { StageCanvas } from '../../../stage/StageCanvas'
import { landingBounce } from '../../../stage/motion'
import { blobTexture } from '../../../stage/textures'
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
import { denomStyle } from './palette'
import { blockLabelTexture, tableGrainTexture } from './textures'

function ignoreRaycast() {
  // Shadows, the table, and the gap marker are not blocks you can pick up.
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
  const ref = useRef<MeshPhysicalMaterial>(null)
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
    <meshPhysicalMaterial
      ref={ref}
      color={color}
      roughness={0.32}
      metalness={0.02}
      clearcoat={0.55}
      clearcoatRoughness={0.28}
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
        <mesh
          position={[0, -BLOCK_HEIGHT / 2 + 0.03, 0]}
          raycast={ignoreRaycast}
        >
          <boxGeometry args={[length * 0.9, 0.045, BLOCK_DEPTH * 0.78]} />
          <meshBasicMaterial color="#1e1b4b" transparent opacity={0.35} />
        </mesh>
        {piece.denominator === 1 ? (
          <group>
            {[-1, 1].map((side) => (
              <mesh
                key={side}
                position={[side * (length / 2 - 0.07), 0, 0]}
                raycast={ignoreRaycast}
              >
                <boxGeometry
                  args={[0.1, BLOCK_HEIGHT * 0.62, BLOCK_DEPTH * 0.62]}
                />
                <meshPhysicalMaterial
                  color="#7c3aed"
                  roughness={0.3}
                  clearcoat={0.4}
                />
              </mesh>
            ))}
          </group>
        ) : null}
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
      <ToyLights />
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
        <meshStandardMaterial color="#6d28d9" roughness={0.72} />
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

function BlockDrag({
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
  const piecesRef = useRef(pieces)
  const onSelectRef = useRef(onSelect)
  const onPlaceRef = useRef(onPlace)
  const dragRef = useRef<{
    id: string
    offset: number
    laneOffset: number
    rawX: number
    rawZ: number
  } | null>(null)

  useEffect(() => {
    piecesRef.current = pieces
    onSelectRef.current = onSelect
    onPlaceRef.current = onPlace
  }, [onPlace, onSelect, pieces])

  return (
    <PieceDrag
      rootRef={blocksRef}
      controlsRef={controlsRef}
      resolve={(object) =>
        typeof object.userData.pieceId === 'string'
          ? { id: object.userData.pieceId, draggable: true }
          : null
      }
      onStart={(id, point) => {
        const piece = piecesRef.current.find((item) => item.id === id)
        if (!piece) return
        onSelectRef.current(id)
        dragRef.current = {
          id,
          offset: cellAtWorld(point.x) - piece.x,
          laneOffset: laneFromWorld(point.z) - piece.z,
          rawX: piece.x,
          rawZ: piece.z,
        }
      }}
      onMove={(id, point) => {
        const drag = dragRef.current
        if (!drag || drag.id !== id) return
        drag.rawX = cellAtWorld(point.x) - drag.offset
        drag.rawZ = laneFromWorld(point.z) - drag.laneOffset
        setLiftedId(id)
        setPreview(dragPreview(piecesRef.current, id, drag.rawX, drag.rawZ))
      }}
      onEnd={(id, _point, moved) => {
        const drag = dragRef.current
        dragRef.current = null
        setPreview(null)
        setLiftedId(null)
        if (moved && drag && drag.id === id)
          onPlaceRef.current(id, drag.rawX, drag.rawZ)
      }}
      onCancel={() => {
        dragRef.current = null
        setPreview(null)
        setLiftedId(null)
      }}
    />
  )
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
        touches={orbitTouches}
      />
      <BlockDrag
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
    <StageCanvas
      clearColor="#efe8ff"
      camera={{ position: [0.35, 3.7, 5.7], fov: 40, near: 0.1, far: 40 }}
    >
      <Scene
        pieces={pieces}
        selectedId={selectedId}
        reduceMotion={reduceMotion}
        onSelect={onSelect}
        onPlace={onPlace}
      />
    </StageCanvas>
  )
}
