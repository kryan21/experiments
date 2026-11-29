import { useLayoutEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'

export type PointerRef = { current: { x: number; y: number } }

/* Deterministic pseudo-random so the island is identical on every load. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const noise3 = (x: number, y: number, z: number) =>
  Math.sin(x * 3.1 + y * 1.7) * 0.5 +
  Math.sin(y * 4.3 + z * 2.9) * 0.3 +
  Math.sin(z * 5.7 + x * 2.3) * 0.2

function buildRockGeometry() {
  const geo = new THREE.IcosahedronGeometry(1, 4)
  const pos = geo.attributes.position as THREE.BufferAttribute
  const v = new THREE.Vector3()
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i)
    // Roughness: displace along the normal direction.
    const n = 1 + noise3(v.x, v.y, v.z) * 0.16
    v.multiplyScalar(n)
    // Flatten the top into a plateau the moss can sit on.
    if (v.y > 0.22) v.y = 0.22 + (v.y - 0.22) * 0.28
    // Taper the underside into a keel.
    if (v.y < 0) {
      const t = 1 + v.y * 0.55
      v.x *= t
      v.z *= t
    }
    pos.setXYZ(i, v.x, v.y, v.z)
  }
  geo.computeVertexNormals()
  return geo
}

function buildMossGeometry() {
  // A thick moss slab (short cylinder) so the green reads as a layer, not a line.
  const geo = new THREE.CylinderGeometry(1, 0.94, 0.14, 64, 1)
  const pos = geo.attributes.position as THREE.BufferAttribute
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const y = pos.getY(i)
    const z = pos.getZ(i)
    if (y > 0) {
      // Dome the top face + speckle so it is not a flat disc.
      const r = Math.hypot(x, z)
      pos.setY(i, y + 0.09 * (1 - r * r) + noise3(x * 2, z * 2, 0.5) * 0.03)
    } else {
      // Break the rim: push side vertices radially so the edge is organic, not a plate.
      const k = 1 + noise3(x * 3, y * 5, z * 3) * 0.07
      pos.setX(i, x * k)
      pos.setZ(i, z * k)
    }
  }
  geo.computeVertexNormals()
  return geo
}

const FLOWER_COLORS = ['#f2a0b5', '#f7c08a', '#ffffff', '#e9e2f5']
const CRYSTALS = [
  { p: [0.55, 0.34, 0.15] as const, h: 1.05, tilt: 0.08 },
  { p: [0.95, 0.34, -0.35] as const, h: 0.72, tilt: -0.12 },
  { p: [0.1, 0.34, 0.5] as const, h: 0.62, tilt: 0.14 },
  { p: [-0.35, 0.34, -0.5] as const, h: 0.85, tilt: -0.06 },
  { p: [-0.85, 0.34, 0.25] as const, h: 0.5, tilt: 0.18 },
  { p: [1.3, 0.34, 0.3] as const, h: 0.44, tilt: -0.16 },
  { p: [-1.2, 0.34, -0.3] as const, h: 0.38, tilt: 0.1 },
]

function IslandScene({ pointer, reducedMotion }: { pointer: PointerRef; reducedMotion: boolean }) {
  const group = useRef<THREE.Group>(null!)
  const hovered = useRef(false)
  const smooth = useRef({ rx: 0, ry: 0, tx: 0, s: 1 })

  const rockGeo = useMemo(buildRockGeometry, [])
  const mossGeo = useMemo(buildMossGeometry, [])

  const flowers = useMemo(() => {
    const rnd = mulberry32(7)
    // Clustered around the crystal bases, like real flower beds — not uniform scatter.
    const centers = [
      [0.9, 0.5],
      [-0.6, 0.7],
      [-1.4, -0.2],
      [1.5, -0.4],
      [0.1, -0.9],
      [-0.1, 0.9],
    ]
    return Array.from({ length: 36 }, (_, i) => {
      const c = centers[i % centers.length]
      const a = rnd() * Math.PI * 2
      const r = Math.sqrt(rnd()) * 0.42
      const x = c[0] + Math.cos(a) * r
      const z = c[1] + Math.sin(a) * r * 0.75
      const y = 0.44 + 0.09 * (1 - (x / 1.9) ** 2 - (z / 1.4) ** 2) + rnd() * 0.03
      return { p: [x, Math.max(y, 0.42), z] as const, c: FLOWER_COLORS[i % FLOWER_COLORS.length], s: 1.1 + rnd() * 0.7 }
    })
  }, [])

  const stones = useMemo(() => {
    const rnd = mulberry32(21)
    return Array.from({ length: 16 }, () => {
      const a = rnd() * Math.PI * 2
      const r = Math.sqrt(rnd()) * 1.7
      const x = Math.cos(a) * r
      const z = Math.sin(a) * r * 0.72
      return { p: [x, 0.4, z] as const, s: 0.7 + rnd() * 0.9 }
    })
  }, [])

  const flowerRef = useRef<THREE.InstancedMesh>(null!)
  const stoneRef = useRef<THREE.InstancedMesh>(null!)

  useLayoutEffect(() => {
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const sc = new THREE.Vector3()
    const pos = new THREE.Vector3()
    flowers.forEach((f, i) => {
      pos.set(f.p[0], f.p[1], f.p[2])
      sc.setScalar(f.s)
      m.compose(pos, q, sc)
      flowerRef.current.setMatrixAt(i, m)
      flowerRef.current.setColorAt(i, new THREE.Color(f.c))
    })
    flowerRef.current.instanceMatrix.needsUpdate = true
    if (flowerRef.current.instanceColor) flowerRef.current.instanceColor.needsUpdate = true
    stones.forEach((s, i) => {
      pos.set(s.p[0], s.p[1], s.p[2])
      sc.setScalar(s.s)
      m.compose(pos, q, sc)
      stoneRef.current.setMatrixAt(i, m)
    })
    stoneRef.current.instanceMatrix.needsUpdate = true
  }, [flowers, stones])

  useFrame((state, delta) => {
    const g = group.current
    const t = state.clock.elapsedTime
    const s = smooth.current
    if (reducedMotion) {
      g.rotation.y = 0
      g.rotation.x = 0
      g.position.y = 0
      g.scale.setScalar(1)
      return
    }
    // Idle drift: slow yaw ±5° on a 16s loop + vertical bob on a 5.5s sine.
    const idleYaw = Math.sin((t / 16) * Math.PI * 2) * 0.087
    const bob = Math.sin((t / 5.5) * Math.PI * 2) * 0.06
    // Pointer parallax, lerped so it trails the cursor softly.
    const tx = pointer.current.x * 0.12
    const ty = -pointer.current.y * 0.085
    const px = pointer.current.x * 0.14
    const k = 1 - Math.pow(0.001, delta) // frame-rate independent lerp
    s.ry += (idleYaw + tx - s.ry) * Math.min(1, k * 0.9)
    s.rx += (ty - s.rx) * Math.min(1, k * 0.9)
    s.tx += (px - s.tx) * Math.min(1, k * 0.9)
    const targetScale = hovered.current ? 1.02 : 1
    s.s += (targetScale - s.s) * Math.min(1, k * 1.4)
    g.rotation.y = s.ry
    g.rotation.x = s.rx
    g.position.x = s.tx
    g.position.y = bob
    g.scale.setScalar(s.s)
  })

  return (
    <group
      ref={group}
      scale={1.22}
      onPointerOver={() => {
        hovered.current = true
      }}
      onPointerOut={() => {
        hovered.current = false
      }}
    >
      {/* Wet rock, faceted — warm brown so the facets read instead of going black. */}
      <mesh geometry={rockGeo} scale={[2.15, 1.05, 1.65]}>
        <meshStandardMaterial color="#4a3826" roughness={0.78} metalness={0.08} flatShading envMapIntensity={0.9} />
      </mesh>
      {/* Mossy plateau — thick slab, bright enough to read as green. */}
      <mesh geometry={mossGeo} position={[0, 0.36, 0]} scale={[2.0, 1, 1.5]}>
        <meshStandardMaterial color="#6b8a3f" roughness={1} metalness={0} envMapIntensity={0.5} />
      </mesh>
      {/* Quartz crystals: transmissive shell + glowing amber core. */}
      {CRYSTALS.map((c, i) => (
        <group
          key={i}
          position={[c.p[0], c.p[1] + c.h * 0.32, c.p[2]]}
          rotation={[c.tilt, 0, c.tilt * 0.7]}
          scale={[1, c.h / 0.32, 1]}
        >
          <mesh>
            <octahedronGeometry args={[0.17, 0]} />
            {/* True transparency, not transmission: reads as quartz in every renderer. */}
            <meshStandardMaterial
              color="#f2e7c8"
              emissive="#ff9a3c"
              emissiveIntensity={0.35}
              roughness={0.08}
              metalness={0}
              transparent
              opacity={0.62}
              envMapIntensity={2.6}
              flatShading
            />
          </mesh>
          <mesh scale={0.42}>
            <octahedronGeometry args={[0.17, 0]} />
            <meshBasicMaterial color="#ff9a2e" toneMapped={false} />
          </mesh>
        </group>
      ))}
      {/* Warm glow from the crystal cluster. */}
      <pointLight position={[0.55, 1.3, 0.5]} intensity={8} distance={5} color="#ffb45e" />
      {/* Flower clusters. */}
      <instancedMesh ref={flowerRef} args={[undefined, undefined, flowers.length]}>
        <icosahedronGeometry args={[0.075, 0]} />
        <meshStandardMaterial roughness={0.55} metalness={0} envMapIntensity={0.8} />
      </instancedMesh>
      {/* Blue-white stones. */}
      <instancedMesh ref={stoneRef} args={[undefined, undefined, stones.length]}>
        <dodecahedronGeometry args={[0.055, 0]} />
        <meshStandardMaterial color="#aebfe0" roughness={0.35} metalness={0.1} envMapIntensity={1.4} flatShading />
      </instancedMesh>
    </group>
  )
}

export default function Island({
  pointer,
  reducedMotion,
  onCanvasReady,
}: {
  pointer: PointerRef
  reducedMotion: boolean
  onCanvasReady: (el: HTMLCanvasElement) => void
}) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0.9, 6.4], fov: 36 }}
      gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
      onCreated={({ gl }) => onCanvasReady(gl.domElement)}
      style={{ background: 'transparent' }}
    >
      <ambientLight intensity={0.35} />
      <hemisphereLight args={['#44506e', '#332211', 0.55]} />
      {/* Warm key light from the upper-left, as in the reference still. */}
      <directionalLight position={[-5, 6, 4]} intensity={3.0} color="#ffe8c8" />
      <directionalLight position={[4, 1, -3]} intensity={0.5} color="#9db4ff" />
      <IslandScene pointer={pointer} reducedMotion={reducedMotion} />
      {/* In-code studio environment — no network HDR fetch. */}
      <Environment resolution={256}>
        <Lightformer intensity={2.2} position={[0, 5, 0]} rotation-x={Math.PI / 2} scale={[9, 9, 1]} color="#fff2dd" />
        <Lightformer intensity={1.1} position={[-5, 1, -1]} rotation-y={Math.PI / 2} scale={[6, 2, 1]} color="#cdd8ff" />
        <Lightformer intensity={0.9} position={[5, 0, 0]} rotation-y={-Math.PI / 2} scale={[5, 2, 1]} color="#ffe9c4" />
      </Environment>
    </Canvas>
  )
}
