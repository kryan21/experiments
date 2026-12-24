import { Suspense, useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, useTexture } from '@react-three/drei'
import { auroraFragment, auroraVertex } from './aurora'

export type MouseRef = { x: number; y: number }

function Aurora({ mouse, reduced }: { mouse: React.MutableRefObject<MouseRef>; reduced: boolean }) {
  const mat = useRef<THREE.ShaderMaterial>(null)
  const { viewport } = useThree()
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uAspect: { value: 1.6 },
    }),
    [],
  )
  useFrame((state, dt) => {
    if (!mat.current) return
    if (!reduced) mat.current.uniforms.uTime.value += dt
    mat.current.uniforms.uAspect.value = viewport.aspect
    const m = mat.current.uniforms.uMouse.value as THREE.Vector2
    m.x = THREE.MathUtils.lerp(m.x, mouse.current.x, 0.04)
    m.y = THREE.MathUtils.lerp(m.y, mouse.current.y, 0.04)
    void state
  })
  return (
    <mesh position={[0, 0, -9]}>
      <planeGeometry args={[46, 27]} />
      <shaderMaterial
        ref={mat}
        vertexShader={auroraVertex}
        fragmentShader={auroraFragment}
        uniforms={uniforms}
        depthWrite={false}
      />
    </mesh>
  )
}

function makeMarqueeTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 4096
  canvas.height = 340
  const draw = () => {
    const ctx = canvas.getContext('2d')!
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.fillStyle = '#ffffff'
    ctx.textBaseline = 'middle'
    ctx.font = '800 235px Unbounded, "Arial Black", sans-serif'
    const word = 'FUTURE MODE ✦ '
    const w = ctx.measureText(word).width
    for (let x = 0; x < canvas.width + w; x += w) {
      ctx.fillText(word, x, canvas.height / 2 + 8)
    }
  }
  draw()
  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.anisotropy = 4
  tex.colorSpace = THREE.SRGBColorSpace
  if (document.fonts?.ready) {
    document.fonts.ready.then(() => {
      draw()
      tex.needsUpdate = true
    })
  }
  return tex
}

function Marquee({ reduced }: { reduced: boolean }) {
  const tex = useMemo(makeMarqueeTexture, [])
  useFrame((_, dt) => {
    if (!reduced) tex.offset.x = (tex.offset.x + dt * 0.022) % 1
  })
  return (
    <mesh position={[0, 2.95, -4]}>
      <planeGeometry args={[30, 2.49]} />
      <meshBasicMaterial map={tex} transparent depthWrite={false} opacity={0.96} />
    </mesh>
  )
}

function makeGlowTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const ctx = canvas.getContext('2d')!
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128)
  g.addColorStop(0, 'rgba(165,243,252,0.85)')
  g.addColorStop(0.35, 'rgba(34,211,238,0.38)')
  g.addColorStop(1, 'rgba(34,211,238,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 256, 256)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function useGlassMaterial() {
  return useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#eaf9ff'),
        metalness: 0,
        roughness: 0.06,
        transmission: 1,
        thickness: 0.6,
        ior: 1.45,
        clearcoat: 1,
        clearcoatRoughness: 0.1,
        iridescence: 0.55,
        iridescenceIOR: 1.3,
        attenuationColor: new THREE.Color('#cffafe'),
        attenuationDistance: 6,
        specularIntensity: 1.1,
        emissive: new THREE.Color('#7dd3fc'),
        emissiveIntensity: 0.22,
        envMapIntensity: 2.2,
      }),
    [],
  )
}

function Halo({ reduced }: { reduced: boolean }) {
  const group = useRef<THREE.Group>(null)
  const glow = useRef<THREE.Mesh>(null)
  const orbA = useRef<THREE.Mesh>(null)
  const orbB = useRef<THREE.Mesh>(null)
  const glass = useGlassMaterial()
  const glowTex = useMemo(makeGlowTexture, [])
  const spikes = useMemo(() => {
    const arr: { pos: [number, number, number]; rotZ: number; len: number }[] = []
    const R = 1.02
    for (let i = 0; i < 30; i++) {
      const a = (i / 30) * Math.PI * 2 + (Math.sin(i * 37.7) * 0.5 + 0.5) * 0.12
      const len = 0.1 + (Math.sin(i * 91.3) * 0.5 + 0.5) * 0.22
      arr.push({
        pos: [Math.cos(a) * (R + len * 0.32), Math.sin(a) * (R + len * 0.32), 0],
        rotZ: a - Math.PI / 2,
        len,
      })
    }
    return arr
  }, [])
  useFrame((state) => {
    const t = reduced ? 0 : state.clock.elapsedTime
    if (group.current) {
      group.current.position.y = 2.42 + Math.sin(t * 0.55) * 0.07
      group.current.rotation.x = 0.1 + Math.sin(t * 0.4) * 0.03
      group.current.rotation.y = Math.sin(t * 0.3) * 0.06
    }
    if (glow.current) {
      const s = 5.4 + Math.sin(t * 0.8) * 0.35
      glow.current.scale.set(s, s, 1)
    }
    if (orbA.current) orbA.current.position.y = -0.05 + Math.sin(t * 0.7 + 1) * 0.06
    if (orbB.current) orbB.current.position.y = -0.58 + Math.sin(t * 0.9) * 0.05
  })
  return (
    <group ref={group} position={[0.78, 2.42, 0.55]}>
      <mesh ref={glow} position={[0, 0, -0.5]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial
          map={glowTex}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          opacity={0.55}
        />
      </mesh>
      <mesh material={glass}>
        <torusGeometry args={[1.02, 0.11, 32, 140]} />
      </mesh>
      {spikes.map((s, i) => (
        <mesh key={i} material={glass} position={s.pos} rotation={[0, 0, s.rotZ]}>
          <coneGeometry args={[0.042, s.len, 10]} />
        </mesh>
      ))}
      <mesh ref={orbA} material={glass} position={[-0.08, -0.05, 0.08]}>
        <sphereGeometry args={[0.32, 48, 48]} />
      </mesh>
      <mesh ref={orbB} material={glass} position={[0.68, -0.58, 0.12]}>
        <sphereGeometry args={[0.125, 40, 40]} />
      </mesh>
    </group>
  )
}

function FigureAndClouds({
  mouse,
  reduced,
}: {
  mouse: React.MutableRefObject<MouseRef>
  reduced: boolean
}) {
  const figureTex = useTexture('assets/figure.webp')
  const cloudsTex = useTexture('assets/clouds.webp')
  const group = useRef<THREE.Group>(null)
  const clouds = useRef<THREE.Mesh>(null)
  const { viewport } = useThree()
  const cur = useRef({ x: 0, y: 0 })
  useEffect(() => {
    figureTex.colorSpace = THREE.SRGBColorSpace
    cloudsTex.colorSpace = THREE.SRGBColorSpace
    figureTex.anisotropy = 4
    cloudsTex.anisotropy = 4
  }, [figureTex, cloudsTex])
  useFrame((state, dt) => {
    const t = reduced ? 0 : state.clock.elapsedTime
    cur.current.x = THREE.MathUtils.lerp(cur.current.x, reduced ? 0 : mouse.current.x, 0.045)
    cur.current.y = THREE.MathUtils.lerp(cur.current.y, reduced ? 0 : mouse.current.y, 0.045)
    if (group.current) {
      const s = Math.min(1, viewport.aspect / 1.25)
      group.current.scale.setScalar(s)
      group.current.position.x = cur.current.x * 0.38
      group.current.position.y =
        cur.current.y * 0.2 + Math.sin(t * 0.5) * 0.05 - (1 - s) * 2.4
      group.current.rotation.y = cur.current.x * 0.03
    }
    if (clouds.current) {
      clouds.current.position.x = cur.current.x * 0.85 + Math.sin(t * 0.05) * 0.6
    }
    void dt
  })
  return (
    <>
      <group ref={group}>
        <mesh position={[0.35, -1.45, 0]}>
          <planeGeometry args={[7.13, 9.8]} />
          <meshBasicMaterial map={figureTex} transparent depthWrite={false} />
        </mesh>
        <Halo reduced={reduced} />
      </group>
      <mesh ref={clouds} position={[0, -5.15, 1.05]}>
        <planeGeometry args={[27, 15.43]} />
        <meshBasicMaterial map={cloudsTex} transparent depthWrite={false} opacity={0.96} />
      </mesh>
    </>
  )
}

export default function Scene({
  mouse,
  reduced,
}: {
  mouse: React.MutableRefObject<MouseRef>
  reduced: boolean
}) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ fov: 42, position: [0, 0, 10], near: 0.1, far: 60 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      style={{ position: 'absolute', inset: 0 }}
    >
      <color attach="background" args={['#02061f']} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[4, 6, 6]} intensity={1.6} color="#ffffff" />
      <pointLight position={[0.8, 2.6, 3.2]} intensity={14} color="#22d3ee" />
      <pointLight position={[-5, 1, 3]} intensity={9} color="#d946ef" />
      <Aurora mouse={mouse} reduced={reduced} />
      <Marquee reduced={reduced} />
      <Suspense fallback={null}>
        <FigureAndClouds mouse={mouse} reduced={reduced} />
      </Suspense>
      <Environment resolution={256}>
        <group rotation={[-Math.PI / 3, 0, 0]}>
          <Lightformer form="circle" intensity={5} position={[0, 5, -9]} scale={2} color="#a5f3fc" />
          <Lightformer intensity={2.5} position={[-5, 1, -1]} scale={[3, 0.8]} color="#e879f9" />
          <Lightformer intensity={2.5} position={[5, -1, -1]} scale={[3, 0.8]} color="#38bdf8" />
          <Lightformer intensity={1.6} position={[0, -5, 0]} scale={[4, 1]} color="#818cf8" />
        </group>
      </Environment>
    </Canvas>
  )
}
