import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei/core/OrbitControls.js'
import { RoundedBox } from '@react-three/drei/core/RoundedBox.js'
import { type Group, type Mesh, type MeshPhysicalMaterial } from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { ToyLights } from '../../../stage/lights'
import { landingBounce } from '../../../stage/motion'
import { orbitTouches } from '../../../stage/orbit'
import { PieceDrag } from '../../../stage/PieceDrag'
import { StageCanvas } from '../../../stage/StageCanvas'
import {
  blobTexture,
  feltTexture,
  inkLabelTexture,
} from '../../../stage/textures'
import {
  CHIP_RADIUS,
  chipPalette,
  planPlacement,
  stackHeight,
  type Chip,
} from './counterMat'

function ignoreRaycast() {
  // The mat and shadows are not chips.
}

function ChipView({
  chip,
  lifted,
  selected,
  paired,
  reduceMotion,
  pile,
}: {
  chip: Chip
  lifted: boolean
  selected: boolean
  paired: boolean
  reduceMotion: boolean
  pile: number
}) {
  const group = useRef<Group>(null)
  const shadow = useRef<Mesh>(null)
  const material = useRef<MeshPhysicalMaterial>(null)
  const shown = useRef({
    x: chip.x,
    y: 0.12,
    z: chip.z,
    spin: 0,
    bounce: 1,
    goalX: chip.x,
    goalZ: chip.z,
  })
  const color = chipPalette[chip.color]
  const other =
    chip.color === 'positive' ? chipPalette.negative : chipPalette.positive
  const label = useMemo(
    () =>
      inkLabelTexture(chip.color === 'positive' ? '+' : '\u2212', color.ink, {
        font: '900 180px system-ui, sans-serif',
        width: 256,
        height: 256,
      }),
    [chip.color, color.ink],
  )
  const targetY = lifted ? 0.78 : 0.1 + pile * 0.15

  useFrame(({ clock }, delta) => {
    const node = group.current
    if (!node) return
    const current = shown.current
    const landed = current.goalX !== chip.x || current.goalZ !== chip.z
    if (landed && !lifted) current.bounce = 0
    current.goalX = chip.x
    current.goalZ = chip.z
    if (reduceMotion) {
      current.x = chip.x
      current.z = chip.z
      current.y = targetY
      current.spin = 0
      current.bounce = 1
    } else {
      const follow = 1 - Math.exp(-delta * (lifted ? 22 : 12))
      current.x += (chip.x - current.x) * follow
      current.z += (chip.z - current.z) * follow
      current.y += (targetY - current.y) * follow
      current.spin = lifted ? 0.2 : current.spin * 0.86
      if (!lifted) current.bounce += delta
    }
    const bounce = lifted ? 0 : landingBounce(current.bounce, reduceMotion)
    node.position.set(current.x, current.y + bounce, current.z)
    node.rotation.z = current.spin
    node.rotation.x = current.spin * 0.4
    if (shadow.current) {
      shadow.current.position.set(current.x, 0.025, current.z)
      const scale = lifted ? 0.72 : 1
      shadow.current.scale.set(scale, scale, scale)
    }
    const body = material.current
    if (!body) return
    if (paired) {
      body.emissive.set('#fef08a')
      body.emissiveIntensity = reduceMotion
        ? 0.45
        : 0.35 + Math.sin(clock.elapsedTime * 4) * 0.15
      return
    }
    if (selected) {
      body.emissive.set('#ffffff')
      body.emissiveIntensity = 0.2
      return
    }
    body.emissive.set('#000000')
    body.emissiveIntensity = 0
  })

  return (
    <group>
      <mesh
        ref={shadow}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[chip.x, 0.025, chip.z]}
        raycast={ignoreRaycast}
      >
        <planeGeometry args={[1.05, 1.05]} />
        <meshBasicMaterial
          map={blobTexture()}
          transparent
          depthWrite={false}
          opacity={0.9}
          toneMapped={false}
        />
      </mesh>
      <group ref={group} position={[chip.x, targetY, chip.z]}>
        <mesh position={[0, 0.03, 0]} userData={{ pieceId: String(chip.id) }}>
          <cylinderGeometry args={[CHIP_RADIUS, CHIP_RADIUS, 0.1, 28]} />
          <meshPhysicalMaterial
            ref={material}
            color={color.fill}
            roughness={0.28}
            metalness={0.02}
            clearcoat={0.7}
            clearcoatRoughness={0.22}
          />
        </mesh>
        <mesh position={[0, -0.045, 0]} userData={{ pieceId: String(chip.id) }}>
          <cylinderGeometry args={[CHIP_RADIUS, CHIP_RADIUS, 0.05, 28]} />
          <meshPhysicalMaterial
            color={other.fill}
            roughness={0.34}
            clearcoat={0.4}
          />
        </mesh>
        <mesh
          rotation={[Math.PI / 2, 0, 0]}
          userData={{ pieceId: String(chip.id) }}
        >
          <torusGeometry args={[CHIP_RADIUS, 0.05, 8, 28]} />
          <meshPhysicalMaterial
            color={color.rim}
            roughness={0.35}
            metalness={0.2}
            clearcoat={0.35}
          />
        </mesh>
        <mesh
          position={[0, 0.085, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          raycast={ignoreRaycast}
        >
          <circleGeometry args={[0.28, 24]} />
          <meshBasicMaterial map={label} transparent toneMapped={false} />
        </mesh>
        <mesh userData={{ pieceId: String(chip.id) }}>
          <cylinderGeometry args={[0.62, 0.62, 0.42, 12]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      </group>
    </group>
  )
}

function ZeroMark({ chips }: { chips: Chip[] }) {
  const label = useMemo(
    () =>
      inkLabelTexture('0', '#14532d', {
        font: '800 120px system-ui, sans-serif',
        width: 128,
        height: 128,
      }),
    [],
  )
  const pairs = chips.filter(
    (chip) => chip.pairId !== null && chip.color === 'positive',
  )
  return (
    <group>
      {pairs.map((chip) => {
        const partner = chips.find((item) => item.id === chip.pairId)
        if (!partner) return null
        const x = (chip.x + partner.x) / 2
        const z = (chip.z + partner.z) / 2
        return (
          <group key={chip.id} position={[x, 0, z]}>
            <mesh
              rotation={[-Math.PI / 2, 0, 0]}
              position={[0, 0.03, 0]}
              raycast={ignoreRaycast}
            >
              <ringGeometry args={[0.92, 1.08, 28]} />
              <meshBasicMaterial color="#bef264" toneMapped={false} />
            </mesh>
            <mesh position={[0, 0.62, 0]} raycast={ignoreRaycast}>
              <sphereGeometry args={[0.13, 16, 12]} />
              <meshPhysicalMaterial
                color="#bef264"
                emissive="#84cc16"
                emissiveIntensity={0.4}
                roughness={0.3}
                clearcoat={0.6}
              />
            </mesh>
            <mesh position={[0, 0.62, 0.13]} raycast={ignoreRaycast}>
              <circleGeometry args={[0.08, 16]} />
              <meshBasicMaterial map={label} transparent toneMapped={false} />
            </mesh>
          </group>
        )
      })}
    </group>
  )
}

function Mat() {
  const felt = useMemo(
    () => feltTexture('#15803d', 'rgba(255,255,255,0.45)'),
    [],
  )
  const shadow = useMemo(() => blobTexture(), [])
  return (
    <group>
      <ToyLights fillColor="#86efac" rimColor="#fde68a" keyColor="#fff7ed" />
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.55, 0]}
        raycast={ignoreRaycast}
      >
        <circleGeometry args={[16, 40]} />
        <meshStandardMaterial color="#fff7ed" roughness={1} />
      </mesh>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.46, 0.1]}
        raycast={ignoreRaycast}
      >
        <planeGeometry args={[8.2, 5.6]} />
        <meshBasicMaterial
          map={shadow}
          transparent
          depthWrite={false}
          opacity={0.75}
        />
      </mesh>
      <RoundedBox
        args={[8.4, 0.42, 5.7]}
        radius={0.18}
        smoothness={3}
        position={[0, -0.2, 0]}
        raycast={ignoreRaycast}
      >
        <meshPhysicalMaterial
          color="#c2410c"
          roughness={0.42}
          clearcoat={0.35}
        />
      </RoundedBox>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.012, 0]}
        raycast={ignoreRaycast}
      >
        <planeGeometry args={[7.5, 4.85]} />
        <meshStandardMaterial map={felt} roughness={0.92} />
      </mesh>
    </group>
  )
}

function Scene({
  chips,
  selectedId,
  reduceMotion,
  onSelect,
  onPlace,
}: {
  chips: Chip[]
  selectedId: number | null
  reduceMotion: boolean
  onSelect: (id: number) => void
  onPlace: (id: number, x: number, z: number) => void
}) {
  const rootRef = useRef<Group>(null)
  const controlsRef = useRef<OrbitControlsImpl>(null)
  const chipsRef = useRef(chips)
  const offset = useRef({ x: 0, z: 0 })
  const [drag, setDrag] = useState<{ id: number; x: number; z: number } | null>(
    null,
  )

  useEffect(() => {
    chipsRef.current = chips
  })

  const shown = useMemo(() => {
    if (!drag) return chips
    const plan = planPlacement(chips, drag.id, drag.x, drag.z)
    return chips.map((chip) => {
      if (chip.id === drag.id) {
        return { ...chip, x: plan.x, z: plan.z, pairId: plan.pairWith }
      }
      if (plan.pairWith !== null && chip.id === plan.pairWith) {
        return {
          ...chip,
          x: plan.partnerX,
          z: plan.partnerZ,
          pairId: drag.id,
        }
      }
      if (chip.pairId === drag.id) return { ...chip, pairId: null }
      return chip
    })
  }, [chips, drag])

  return (
    <>
      <color attach="background" args={['#fff7ed']} />
      <fog attach="fog" args={['#fff7ed', 12, 26]} />
      <Mat />
      <group ref={rootRef}>
        {shown.map((chip) => (
          <ChipView
            key={chip.id}
            chip={chip}
            pile={stackHeight(shown, chip)}
            lifted={drag?.id === chip.id}
            selected={chip.id === selectedId}
            paired={chip.pairId !== null}
            reduceMotion={reduceMotion}
          />
        ))}
      </group>
      <ZeroMark chips={shown} />
      <OrbitControls
        ref={controlsRef}
        makeDefault
        enablePan={false}
        enableDamping
        dampingFactor={0.12}
        rotateSpeed={0.7}
        zoomSpeed={0.7}
        minDistance={5}
        maxDistance={14}
        minPolarAngle={0.4}
        maxPolarAngle={1.12}
        minAzimuthAngle={-1.05}
        maxAzimuthAngle={1.05}
        target={[0, 0, 0]}
        touches={orbitTouches}
      />
      <PieceDrag
        rootRef={rootRef}
        controlsRef={controlsRef}
        resolve={(object) => {
          const id = object.userData.pieceId
          return typeof id === 'string' ? { id, draggable: true } : null
        }}
        onStart={(id, point) => {
          const chip = chipsRef.current.find((item) => String(item.id) === id)
          if (!chip) return
          offset.current = { x: point.x - chip.x, z: point.z - chip.z }
          onSelect(chip.id)
        }}
        onMove={(id, point) => {
          setDrag({
            id: Number(id),
            x: point.x - offset.current.x,
            z: point.z - offset.current.z,
          })
        }}
        onEnd={(id, point, moved) => {
          const x = point.x - offset.current.x
          const z = point.z - offset.current.z
          setDrag(null)
          if (moved) onPlace(Number(id), x, z)
        }}
        onCancel={() => setDrag(null)}
      />
    </>
  )
}

export function CounterMat3D({
  chips,
  selectedId,
  reduceMotion,
  onSelect,
  onPlace,
}: {
  chips: Chip[]
  selectedId: number | null
  reduceMotion: boolean
  onSelect: (id: number) => void
  onPlace: (id: number, x: number, z: number) => void
}) {
  return (
    <StageCanvas
      clearColor="#fff7ed"
      camera={{ position: [0.15, 8.6, 6.4], fov: 32, near: 0.1, far: 40 }}
    >
      <Scene
        chips={chips}
        selectedId={selectedId}
        reduceMotion={reduceMotion}
        onSelect={onSelect}
        onPlace={onPlace}
      />
    </StageCanvas>
  )
}
