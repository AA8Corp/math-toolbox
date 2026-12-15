import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei/core/OrbitControls.js'
import { RoundedBox } from '@react-three/drei/core/RoundedBox.js'
import { QuadraticBezierCurve3, Vector3, type Group } from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { integersBetween, plainInteger } from '../../../common/integers'
import { ToyLights } from '../../../stage/lights'
import { panTouches } from '../../../stage/orbit'
import { PieceDrag } from '../../../stage/PieceDrag'
import { StageCanvas } from '../../../stage/StageCanvas'
import { feltTexture, inkLabelTexture } from '../../../stage/textures'
import {
  NUMBER_LINE_MAX,
  NUMBER_LINE_MIN,
  type NumberJump,
} from '../numberline'
import {
  MAX_VISIBLE_ARCS,
  TICK_SPACING,
  arcHeight,
  lineCamera,
  plateFor,
  platePalette,
  previewJump,
  tickX,
  type JumpPreview,
} from './numberLineLab'

function FramedCamera({
  controlsRef,
}: {
  controlsRef: RefObject<OrbitControlsImpl | null>
}) {
  const camera = useThree((state) => state.camera)
  const size = useThree((state) => state.size)
  useLayoutEffect(() => {
    const pose = lineCamera(size.width, size.height)
    camera.position.set(pose.position[0], pose.position[1], pose.position[2])
    camera.lookAt(0, 0.15, 0)
    camera.updateProjectionMatrix()
    const controls = controlsRef.current
    if (controls) {
      controls.target.set(0, 0.15, 0)
      controls.minDistance = Math.max(4, pose.distance * 0.4)
      controls.maxDistance = pose.distance * 1.4
      controls.update()
    }
  }, [camera, controlsRef, size])
  return null
}

const ticks = integersBetween(NUMBER_LINE_MIN, NUMBER_LINE_MAX)

function ignoreRaycast() {
  // The beam, arcs, and plates are not the hopper.
}

function JumpArc({
  from,
  delta,
  color,
  opacity,
}: {
  from: number
  delta: number
  color: string
  opacity: number
}) {
  const curve = useMemo(() => {
    const x0 = tickX(from)
    const x1 = tickX(from + delta)
    return new QuadraticBezierCurve3(
      new Vector3(x0, 0.34, 0.08),
      new Vector3((x0 + x1) / 2, arcHeight(delta), 0.08),
      new Vector3(x1, 0.34, 0.08),
    )
  }, [delta, from])
  const end = tickX(from + delta)
  return (
    <group>
      <mesh raycast={ignoreRaycast}>
        <tubeGeometry args={[curve, 16, 0.045, 6, false]} />
        <meshPhysicalMaterial
          color={color}
          transparent
          opacity={opacity}
          roughness={0.28}
          clearcoat={0.55}
        />
      </mesh>
      <mesh
        position={[end - Math.sign(delta) * 0.16, 0.34, 0.08]}
        rotation={[0, 0, delta > 0 ? -Math.PI / 2 : Math.PI / 2]}
        raycast={ignoreRaycast}
      >
        <coneGeometry args={[0.11, 0.24, 10]} />
        <meshPhysicalMaterial
          color={color}
          transparent
          opacity={opacity}
          roughness={0.28}
          clearcoat={0.4}
        />
      </mesh>
    </group>
  )
}

function Hopper({
  x,
  facing,
  reduceMotion,
}: {
  x: number
  facing: number
  reduceMotion: boolean
}) {
  const group = useRef<Group>(null)
  const motion = useRef({ from: x, to: x, elapsed: 1 })

  useLayoutEffect(() => {
    const current = motion.current
    current.from = group.current?.position.x ?? current.to
    current.to = x
    current.elapsed = 0
  }, [x])

  useFrame((_, delta) => {
    const node = group.current
    if (!node) return
    const current = motion.current
    const duration = reduceMotion ? 0 : 0.52
    current.elapsed += delta
    const t = duration === 0 ? 1 : Math.min(1, current.elapsed / duration)
    const eased = t * t * (3 - 2 * t)
    const span = current.to - current.from
    const hop =
      duration === 0
        ? 0
        : Math.sin(Math.PI * t) * arcHeight(span / TICK_SPACING)
    node.position.set(current.from + span * eased, hop, 0)
  })

  return (
    <group ref={group} position={[x, 0, 0]} scale={1.45}>
      <mesh position={[0, 0.28, 0]} userData={{ pieceId: 'hopper' }}>
        <cylinderGeometry args={[0.2, 0.28, 0.32, 20]} />
        <meshPhysicalMaterial
          color="#65a30d"
          roughness={0.32}
          clearcoat={0.55}
        />
      </mesh>
      <mesh position={[0, 0.56, 0]} userData={{ pieceId: 'hopper' }}>
        <sphereGeometry args={[0.24, 22, 16]} />
        <meshPhysicalMaterial
          color="#84cc16"
          roughness={0.26}
          clearcoat={0.7}
          clearcoatRoughness={0.2}
        />
      </mesh>
      <mesh position={[-0.08, 0.64, 0.16]} raycast={ignoreRaycast}>
        <sphereGeometry args={[0.045, 10, 8]} />
        <meshStandardMaterial color="#14532d" />
      </mesh>
      <mesh position={[0.08, 0.64, 0.16]} raycast={ignoreRaycast}>
        <sphereGeometry args={[0.045, 10, 8]} />
        <meshStandardMaterial color="#14532d" />
      </mesh>
      <mesh
        position={[facing * 0.22, 0.58, 0.12]}
        rotation={[0, 0, facing > 0 ? -0.8 : 0.8]}
        raycast={ignoreRaycast}
      >
        <coneGeometry args={[0.07, 0.16, 8]} />
        <meshStandardMaterial color="#14532d" />
      </mesh>
    </group>
  )
}

function NumberPlate({
  value,
  fill,
  label,
}: {
  value: number
  fill: string
  label: ReturnType<typeof inkLabelTexture> | undefined
}) {
  return (
    <group position={[tickX(value), 0.86, 1.35]} rotation={[-0.78, 0, 0]}>
      <mesh raycast={ignoreRaycast}>
        <planeGeometry args={[0.84, 0.62]} />
        <meshBasicMaterial color={fill} toneMapped={false} />
      </mesh>
      {label ? (
        <mesh position={[0, 0, 0.02]} raycast={ignoreRaycast}>
          <planeGeometry args={[0.78, 0.54]} />
          <meshBasicMaterial map={label} transparent toneMapped={false} />
        </mesh>
      ) : null}
    </group>
  )
}

function Plates() {
  const labels = useMemo(() => {
    const map = new Map<number, ReturnType<typeof inkLabelTexture>>()
    for (const value of ticks) {
      const plate = plateFor(value)
      map.set(
        value,
        inkLabelTexture(plainInteger(value), plate.ink, {
          font: '900 220px system-ui, sans-serif',
          width: 640,
          height: 400,
          stroke: '#ffffff',
        }),
      )
    }
    return map
  }, [])
  return (
    <group>
      {ticks.map((value) => (
        <NumberPlate
          key={value}
          value={value}
          fill={plateFor(value).fill}
          label={labels.get(value)}
        />
      ))}
    </group>
  )
}

function Beam() {
  const half = 10 * TICK_SPACING
  return (
    <group>
      <RoundedBox
        args={[half, 0.32, 0.7]}
        radius={0.1}
        smoothness={3}
        position={[tickX(-5), 0.18, 0]}
        raycast={ignoreRaycast}
      >
        <meshPhysicalMaterial
          color={platePalette.negative.beam}
          roughness={0.32}
          clearcoat={0.45}
        />
      </RoundedBox>
      <RoundedBox
        args={[half, 0.32, 0.7]}
        radius={0.1}
        smoothness={3}
        position={[tickX(5), 0.18, 0]}
        raycast={ignoreRaycast}
      >
        <meshPhysicalMaterial
          color={platePalette.positive.beam}
          roughness={0.32}
          clearcoat={0.45}
        />
      </RoundedBox>
      <mesh position={[0, 0.22, 0]} raycast={ignoreRaycast}>
        <cylinderGeometry args={[0.24, 0.24, 0.4, 20]} />
        <meshPhysicalMaterial
          color={platePalette.zero.beam}
          roughness={0.28}
          clearcoat={0.55}
        />
      </mesh>
      {ticks.map((value) => (
        <mesh
          key={value}
          position={[tickX(value), 0.4, 0]}
          raycast={ignoreRaycast}
        >
          <boxGeometry args={[0.05, value === 0 ? 0.32 : 0.16, 0.74]} />
          <meshStandardMaterial color={value === 0 ? '#4c1d95' : '#0f172a'} />
        </mesh>
      ))}
      <mesh
        position={[tickX(NUMBER_LINE_MIN) - 0.45, 0.24, 0]}
        rotation={[0, 0, Math.PI / 2]}
        raycast={ignoreRaycast}
      >
        <coneGeometry args={[0.22, 0.46, 12]} />
        <meshPhysicalMaterial color="#1d4ed8" roughness={0.3} clearcoat={0.5} />
      </mesh>
      <mesh
        position={[tickX(NUMBER_LINE_MAX) + 0.45, 0.24, 0]}
        rotation={[0, 0, -Math.PI / 2]}
        raycast={ignoreRaycast}
      >
        <coneGeometry args={[0.22, 0.46, 12]} />
        <meshPhysicalMaterial color="#ea580c" roughness={0.3} clearcoat={0.5} />
      </mesh>
    </group>
  )
}

function Room() {
  const felt = useMemo(() => feltTexture('#fff7ed', 'rgba(194,65,12,0.18)'), [])
  return (
    <group>
      <ToyLights fillColor="#7dd3fc" rimColor="#fdba74" keyColor="#fff7ed" />
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.48, 0]}
        raycast={ignoreRaycast}
      >
        <circleGeometry args={[28, 48]} />
        <meshStandardMaterial color="#e0f2fe" roughness={1} />
      </mesh>
      <RoundedBox
        args={[22.8, 0.5, 4.6]}
        radius={0.18}
        smoothness={2}
        position={[0, -0.1, 0.15]}
        raycast={ignoreRaycast}
      >
        <meshPhysicalMaterial
          color="#c2410c"
          roughness={0.4}
          clearcoat={0.35}
        />
      </RoundedBox>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.16, 0.15]}
        raycast={ignoreRaycast}
      >
        <planeGeometry args={[21.8, 3.9]} />
        <meshStandardMaterial map={felt} roughness={0.9} />
      </mesh>
    </group>
  )
}

function Scene({
  position,
  jumps,
  reduceMotion,
  onHop,
  onPlace,
}: {
  position: number
  jumps: NumberJump[]
  reduceMotion: boolean
  onHop: (delta: number) => void
  onPlace: (value: number) => void
}) {
  const rootRef = useRef<Group>(null)
  const controlsRef = useRef<OrbitControlsImpl>(null)
  const positionRef = useRef(position)
  const [preview, setPreview] = useState<JumpPreview | null>(null)

  useEffect(() => {
    positionRef.current = position
  })
  const facing =
    preview && preview.delta !== 0
      ? Math.sign(preview.delta)
      : Math.sign(jumps[jumps.length - 1]?.delta ?? 1) || 1
  const arcs = jumps.slice(-MAX_VISIBLE_ARCS)

  return (
    <>
      <color attach="background" args={['#e0f2fe']} />
      <fog attach="fog" args={['#e0f2fe', 48, 140]} />
      <Room />
      <Beam />
      <Plates />
      {arcs.map((jump, index) => (
        <JumpArc
          key={jump.id}
          from={jump.from}
          delta={jump.delta}
          color={jump.delta >= 0 ? '#65a30d' : '#6d28d9'}
          opacity={0.45 + (index / arcs.length) * 0.55}
        />
      ))}
      {preview && preview.delta !== 0 ? (
        <JumpArc
          from={position}
          delta={preview.delta}
          color={
            preview.off ? '#e11d48' : preview.delta > 0 ? '#84cc16' : '#7c3aed'
          }
          opacity={0.85}
        />
      ) : null}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[tickX(position), 0.04, 0]}
        raycast={ignoreRaycast}
      >
        <ringGeometry args={[0.34, 0.48, 24]} />
        <meshBasicMaterial color="#65a30d" toneMapped={false} />
      </mesh>
      <Hopper x={tickX(position)} facing={facing} reduceMotion={reduceMotion} />
      <group ref={rootRef}>
        <mesh
          position={[tickX(position), 0.62, 0.05]}
          userData={{ pieceId: 'hopper' }}
        >
          <sphereGeometry args={[0.48, 12, 10]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
        {ticks.map((value) => (
          <mesh
            key={value}
            position={[tickX(value), 0.86, 1.35]}
            userData={{ pieceId: `tick:${value}` }}
          >
            <boxGeometry args={[0.84, 0.7, 0.5]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
        ))}
      </group>
      <OrbitControls
        ref={controlsRef}
        makeDefault
        enablePan
        enableDamping
        dampingFactor={0.12}
        rotateSpeed={0.65}
        zoomSpeed={0.7}
        minDistance={4}
        maxDistance={70}
        minPolarAngle={0.5}
        maxPolarAngle={1.05}
        minAzimuthAngle={-0.65}
        maxAzimuthAngle={0.65}
        target={[0, 0.2, 0]}
        touches={panTouches}
      />
      <FramedCamera controlsRef={controlsRef} />
      <PieceDrag
        rootRef={rootRef}
        controlsRef={controlsRef}
        lockCamera="pointer"
        resolve={(object) => {
          const id = object.userData.pieceId
          if (typeof id !== 'string') return null
          return { id, draggable: id === 'hopper' }
        }}
        onStart={() => setPreview(null)}
        onMove={(_id, point) => {
          setPreview(previewJump(positionRef.current, point.x))
        }}
        onEnd={(_id, point, moved) => {
          const next = previewJump(positionRef.current, point.x)
          setPreview(null)
          if (moved && next.delta !== 0) onHop(next.delta)
        }}
        onTap={(id) => {
          if (!id.startsWith('tick:')) return
          const value = Number(id.slice(5))
          if (Number.isInteger(value)) onPlace(value)
        }}
        onCancel={() => setPreview(null)}
      />
    </>
  )
}

export function NumberLineLab3D({
  position,
  jumps,
  reduceMotion,
  onHop,
  onPlace,
}: {
  position: number
  jumps: NumberJump[]
  reduceMotion: boolean
  onHop: (delta: number) => void
  onPlace: (value: number) => void
}) {
  return (
    <StageCanvas
      clearColor="#e0f2fe"
      camera={{ position: [0, 18, 16], fov: 42, near: 0.1, far: 220 }}
    >
      <Scene
        position={position}
        jumps={jumps}
        reduceMotion={reduceMotion}
        onHop={onHop}
        onPlace={onPlace}
      />
    </StageCanvas>
  )
}
