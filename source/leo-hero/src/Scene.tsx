import { Suspense, useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, useTexture } from '@react-three/drei'
import { auroraFragment, auroraVertex } from './aurora'

export type MouseRef = { x: number; y: number }

// 1 on phones (portrait), 0 on desktop widths. Desktop composition is
// approved; every phone adjustment blends in through this factor so
// landscape rendering stays exactly as approved.
function phoneFactor(aspect: number) {
  return THREE.MathUtils.clamp((0.85 - aspect) / 0.3, 0, 1)
}

function Aurora({ mouse, reduced }: { mouse: React.MutableRefObject<MouseRef>; reduced: boolean }) {
  const mat = useRef<THREE.ShaderMaterial>(null)
  const { viewport } = useThree()
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uAspect: { value: 1.6 },
      uUvScaleX: { value: 1 },
      uPortrait: { value: 0 },
    }),
    [],
  )
  useFrame((state, dt) => {
    if (!mat.current) return
    if (!reduced) mat.current.uniforms.uTime.value += dt
    const pf = phoneFactor(viewport.aspect)
    // Portrait: sample the same wide uv band desktop sees (squeezed
    // into the phone frame) instead of a thin center slice.
    mat.current.uniforms.uAspect.value = THREE.MathUtils.lerp(viewport.aspect, 1.6, pf)
    mat.current.uniforms.uUvScaleX.value = THREE.MathUtils.lerp(1, 1.6 / viewport.aspect, pf)
    mat.current.uniforms.uPortrait.value = pf > 0.5 ? 1 : 0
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
    ctx.font = '800 185px Unbounded, "Arial Black", sans-serif'
    const word = 'STRONGER • FITTER • HEALTHIER • '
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
  const { viewport } = useThree()
  const pf = phoneFactor(viewport.aspect)
  const s = THREE.MathUtils.lerp(Math.min(1, viewport.aspect / 1.25), 0.46, pf)
  const y = THREE.MathUtils.lerp(1.35 + 1.6 * Math.min(1, viewport.aspect / 1.25), 1.5, pf)
  useFrame((_, dt) => {
    if (!reduced) tex.offset.x = (tex.offset.x + dt * 0.022) % 1
  })
  return (
    <mesh position={[0, y, -4]} scale={[s, s, 1]}>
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
  g.addColorStop(0, 'rgba(255,224,150,0.85)')
  g.addColorStop(0.35, 'rgba(212,160,23,0.38)')
  g.addColorStop(1, 'rgba(212,160,23,0)')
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
        color: new THREE.Color('#e8b73a'),
        metalness: 1,
        roughness: 0.22,
        clearcoat: 0.6,
        clearcoatRoughness: 0.25,
        specularIntensity: 1.1,
        emissive: new THREE.Color('#8a5f00'),
        emissiveIntensity: 0.28,
        envMapIntensity: 2.4,
      }),
    [],
  )
}

function Halo({ reduced }: { reduced: boolean }) {
  const group = useRef<THREE.Group>(null)
  const glow = useRef<THREE.Mesh>(null)
  const { viewport } = useThree()
  const pf = phoneFactor(viewport.aspect)
  const orbA = useRef<THREE.Mesh>(null)
  const orbB = useRef<THREE.Mesh>(null)
  const glass = useGlassMaterial()
  const glowTex = useMemo(makeGlowTexture, [])
  const spikes = useMemo(() => {
    const arr: { pos: [number, number, number]; rotZ: number; len: number }[] = []
    const R = 2.5
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2 + (Math.sin(i * 37.7) * 0.5 + 0.5) * 0.12
      const len = 0.12 + (Math.sin(i * 91.3) * 0.5 + 0.5) * 0.24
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
      group.current.position.y = 0.78 + Math.sin(t * 0.55) * 0.07
      group.current.rotation.x = 0.1 + Math.sin(t * 0.4) * 0.03
      group.current.rotation.y = Math.sin(t * 0.3) * 0.06
    }
    if (glow.current) {
      const base = THREE.MathUtils.lerp(6.4, 5.0, pf)
      const s = base + Math.sin(t * 0.8) * 0.35
      glow.current.scale.set(s, s, 1)
    }
    if (orbA.current) orbA.current.position.y = -1.55 + Math.sin(t * 0.7 + 1) * 0.08
    if (orbB.current) orbB.current.position.y = 1.72 + Math.sin(t * 0.9) * 0.07
  })
  return (
    <group ref={group} position={[0, 0.78, -0.55]}>
      <mesh ref={glow} position={[0, 0, -0.5]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial
          map={glowTex}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          opacity={THREE.MathUtils.lerp(0.26, 0.15, pf)}
        />
      </mesh>
      <mesh material={glass}>
        <torusGeometry args={[2.5, 0.075, 32, 180]} />
      </mesh>
      {spikes.map((s, i) => (
        <mesh key={i} material={glass} position={s.pos} rotation={[0, 0, s.rotZ]}>
          <coneGeometry args={[0.05, s.len, 10]} />
        </mesh>
      ))}
      <mesh ref={orbA} material={glass} position={[-2.62, -1.55, 0.35]}>
        <sphereGeometry args={[0.27, 48, 48]} />
      </mesh>
      <mesh ref={orbB} material={glass} position={[2.62, 1.72, 0.35]}>
        <sphereGeometry args={[0.16, 40, 40]} />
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
  const figureTex = useTexture('assets/lion.webp')
  const cloudsTex = useTexture('assets/smoke.webp')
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
      const pf = phoneFactor(viewport.aspect)
      // Phone: lion bleeds ~128% of frame width (barbells kiss the
      // edges) so it fills the portrait frame like desktop, instead
      // of shrinking to a third of the height.
      const s = Math.min(
        1,
        THREE.MathUtils.lerp(viewport.aspect / 1.25, 1.13 * viewport.aspect, pf),
      )
      group.current.scale.setScalar(s)
      group.current.position.x = cur.current.x * 0.38
      group.current.position.y =
        cur.current.y * 0.2 + Math.sin(t * 0.5) * 0.05 - (1 - s) * THREE.MathUtils.lerp(1.05, 0.9, pf)
      group.current.rotation.y = cur.current.x * 0.03
    }
    if (clouds.current) {
      clouds.current.position.x = cur.current.x * 0.85 + Math.sin(t * 0.05) * 0.6
    }
    void dt
  })
  const pf = phoneFactor(viewport.aspect)
  return (
    <>
      <group ref={group}>
        <mesh position={[0, 0.62, 0]}>
          <planeGeometry args={[8.7, 5.52]} />
          <meshBasicMaterial map={figureTex} transparent depthWrite={false} />
        </mesh>
        <Halo reduced={reduced} />
      </group>
      {/* Smoke: texture cloud band is the bottom 35%. On phone raise
          the plane so that band actually enters the frame bottom. */}
      <mesh
        ref={clouds}
        position={[0, THREE.MathUtils.lerp(-5.7, 0.1, pf), 1.05]}
        scale={[THREE.MathUtils.lerp(1, 0.5, pf), 1, 1]}
      >
        <planeGeometry args={[27, 15.43]} />
        <meshBasicMaterial
          map={cloudsTex}
          transparent
          depthWrite={false}
          opacity={THREE.MathUtils.lerp(0.8, 0.65, pf)}
        />
      </mesh>
    </>
  )
}

export default function Scene({
  mouse,
  reduced,
  active = true,
}: {
  mouse: React.MutableRefObject<MouseRef>
  reduced: boolean
  active?: boolean
}) {
  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={[1, 1.75]}
      camera={{ fov: 42, position: [0, 0, 10], near: 0.1, far: 60 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      style={{ position: 'absolute', inset: 0, touchAction: 'pan-y' }}
    >
      <color attach="background" args={['#0a0703']} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[4, 6, 6]} intensity={1.6} color="#ffffff" />
      <pointLight position={[0.8, 2.6, 3.2]} intensity={16} color="#f5c542" />
      <pointLight position={[-5, 1, 3]} intensity={9} color="#b07d10" />
      <Aurora mouse={mouse} reduced={reduced} />
      <Marquee reduced={reduced} />
      <Suspense fallback={null}>
        <FigureAndClouds mouse={mouse} reduced={reduced} />
      </Suspense>
      <Environment resolution={256}>
        <group rotation={[-Math.PI / 3, 0, 0]}>
          <Lightformer form="circle" intensity={5} position={[0, 5, -9]} scale={2} color="#ffe6a8" />
          <Lightformer intensity={2.5} position={[-5, 1, -1]} scale={[3, 0.8]} color="#d4a017" />
          <Lightformer intensity={2.5} position={[5, -1, -1]} scale={[3, 0.8]} color="#fff3d6" />
          <Lightformer intensity={1.6} position={[0, -5, 0]} scale={[4, 1]} color="#8a5f00" />
        </group>
      </Environment>
    </Canvas>
  )
}
