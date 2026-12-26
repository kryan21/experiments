import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

/*
 * Experiment 011 — Bouquet Particles.
 * A pink lily bouquet sampled into tens of thousands of coloured points.
 * The points assemble (wrapper first, flowers after), a blue butterfly
 * circles trailing sparkles, the camera dives into the petals, pulls
 * back, and the butterfly lands on top. ~14.5s loop, tap to restart.
 */

const LOOP = 14.5
const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

type Shared = {
  start: number
  mouse: { x: number; y: number }
  reduced: boolean
}

/* ---------------- bouquet point cloud ---------------- */

const bouquetVert = /* glsl */ `
  attribute vec3 aScatter;
  attribute vec3 aColor;
  attribute float aDelay;
  attribute float aSize;
  uniform float uAssembly;
  uniform float uTime;
  uniform float uPixelRatio;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float local = clamp((uAssembly - aDelay * 0.72) / 0.28, 0.0, 1.0);
    float e = 1.0 - pow(1.0 - local, 3.0);
    vec3 scatter = aScatter;
    float ang = (1.0 - e) * 1.6 + uTime * 0.05 * (1.0 - e);
    float ca = cos(ang); float sa = sin(ang);
    scatter.xz = mat2(ca, -sa, sa, ca) * scatter.xz;
    vec3 pos = mix(scatter, position, e);
    pos.x += sin(uTime * 0.9 + position.y * 1.7 + aDelay * 20.0) * 0.012 * e;
    pos.y += cos(uTime * 0.7 + position.x * 1.9) * 0.010 * e;
    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    float twinkle = 0.9 + 0.18 * sin(uTime * 2.6 + aDelay * 90.0);
    gl_PointSize = aSize * uPixelRatio * twinkle * (34.0 / -mv.z);
    vColor = aColor * (0.75 + 0.45 * e);
    vAlpha = 0.35 + 0.65 * e;
    gl_Position = projectionMatrix * mv;
  }
`
const bouquetFrag = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.18, d) * vAlpha;
    if (a < 0.01) discard;
    gl_FragColor = vec4(vColor, a);
  }
`

function useBouquetGeometry() {
  const [geo, setGeo] = useState<THREE.BufferGeometry | null>(null)
  useEffect(() => {
    let dead = false
    const img = new Image()
    img.src = 'assets/bouquet.webp'
    img.onload = () => {
      if (dead) return
      const W = img.naturalWidth
      const H = img.naturalHeight
      const cv = document.createElement('canvas')
      cv.width = W
      cv.height = H
      const ctx = cv.getContext('2d', { willReadFrequently: true })!
      ctx.drawImage(img, 0, 0)
      const px = ctx.getImageData(0, 0, W, H).data
      const worldW = 5.2
      const worldH = (worldW * H) / W
      const step = 3
      const pos: number[] = []
      const scatter: number[] = []
      const col: number[] = []
      const delay: number[] = []
      const size: number[] = []
      let seed = 1234567
      const rand = () => {
        seed = (seed * 16807) % 2147483647
        return (seed - 1) / 2147483646
      }
      for (let y = 0; y < H; y += step) {
        for (let x = 0; x < W; x += step) {
          const i = (y * W + x) * 4
          const r = px[i]
          const g = px[i + 1]
          const b = px[i + 2]
          const mx = Math.max(r, g, b)
          if (mx < 30) continue
          const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255
          const wx = (x / W - 0.5) * worldW + (rand() - 0.5) * 0.02
          const wy = (0.5 - y / H) * worldH + 0.1 + (rand() - 0.5) * 0.02
          const dome = Math.max(0, 1 - (wx / (worldW / 2)) ** 2) * (wy > 0.4 ? 0.38 : 0.1)
          const wz = (lum - 0.38) * 0.85 + dome + (rand() - 0.5) * 0.14
          pos.push(wx, wy, wz)
          // loose sparkling cloud the bouquet condenses out of
          const th = rand() * Math.PI * 2
          const ph = Math.acos(2 * rand() - 1)
          const rad = 3.4 + rand() * 3.6
          scatter.push(
            Math.sin(ph) * Math.cos(th) * rad,
            Math.cos(ph) * rad * 0.78 + 0.4,
            Math.sin(ph) * Math.sin(th) * rad * 0.7,
          )
          const boost = 1.16
          col.push(
            Math.min(1, (r / 255) * boost),
            Math.min(1, (g / 255) * boost),
            Math.min(1, (b / 255) * boost),
          )
          const v = (wy + worldH / 2) / worldH // 0 bottom .. 1 top
          delay.push(clamp01((1 - v) * 0.62 + rand() * 0.38))
          size.push(0.75 + rand() * 0.75)
        }
      }
      const g = new THREE.BufferGeometry()
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
      g.setAttribute('aScatter', new THREE.Float32BufferAttribute(scatter, 3))
      g.setAttribute('aColor', new THREE.Float32BufferAttribute(col, 3))
      g.setAttribute('aDelay', new THREE.Float32BufferAttribute(delay, 1))
      g.setAttribute('aSize', new THREE.Float32BufferAttribute(size, 1))
      ;(window as unknown as { __points: number }).__points = delay.length
      setGeo(g)
    }
    return () => {
      dead = true
    }
  }, [])
  return geo
}

function Bouquet({ shared }: { shared: Shared }) {
  const geo = useBouquetGeometry()
  const group = useRef<THREE.Group>(null)
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: bouquetVert,
        fragmentShader: bouquetFrag,
        uniforms: {
          uAssembly: { value: 0 },
          uTime: { value: 0 },
          uPixelRatio: { value: Math.min(2, window.devicePixelRatio || 1) },
        },
        transparent: true,
        depthWrite: false,
      }),
    [],
  )
  useFrame(({ clock }) => {
    const t = phaseT(shared)
    const now = clock.elapsedTime
    material.uniforms.uTime.value = now
    material.uniforms.uAssembly.value = shared.reduced ? 1 : smooth(1.0, 4.5, t)
    if (group.current) {
      group.current.rotation.y = Math.sin(now * 0.45) * 0.07
      group.current.position.y = Math.sin(now * 0.8) * 0.05
    }
  })
  if (!geo) return null
  return (
    <group ref={group}>
      <points geometry={geo} material={material} frustumCulled={false} />
    </group>
  )
}

/* ---------------- dust + glow ---------------- */

function spriteTexture(inner: string, outer: string) {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const ctx = c.getContext('2d')!
  const gr = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  gr.addColorStop(0, inner)
  gr.addColorStop(1, outer)
  ctx.fillStyle = gr
  ctx.fillRect(0, 0, 128, 128)
  return new THREE.CanvasTexture(c)
}

function Dust() {
  const ref = useRef<THREE.Points>(null)
  const { geo, tex } = useRef(
    (() => {
      const n = 380
      const p = new Float32Array(n * 3)
      for (let i = 0; i < n; i++) {
        p[i * 3] = (Math.random() - 0.5) * 13
        p[i * 3 + 1] = (Math.random() - 0.5) * 10
        p[i * 3 + 2] = -2 + Math.random() * 4
      }
      const g = new THREE.BufferGeometry()
      g.setAttribute('position', new THREE.BufferAttribute(p, 3))
      return { geo: g, tex: spriteTexture('rgba(255,220,240,1)', 'rgba(255,220,240,0)') }
    })(),
  ).current
  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.y = clock.elapsedTime * 0.014
  })
  return (
    <points ref={ref} geometry={geo} frustumCulled={false}>
      <pointsMaterial
        map={tex}
        size={0.055}
        transparent
        opacity={0.5}
        color="#ffd7ec"
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  )
}

function Glow() {
  const tex = useRef(spriteTexture('rgba(236,72,153,0.55)', 'rgba(236,72,153,0)')).current
  return (
    <mesh position={[0, 0.7, -3.2]}>
      <planeGeometry args={[10.5, 10.5]} />
      <meshBasicMaterial
        map={tex}
        transparent
        opacity={0.3}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  )
}

/* ---------------- butterfly + sparkle trail ---------------- */

const LAND = new THREE.Vector3(0.62, 3.05, 0.75)

function butterflyPos(t: number, out: THREE.Vector3) {
  if (t < 1.5) {
    const e = smooth(0, 1.5, t)
    out.set(lerp(-5.4, -2.9, e), lerp(3.4, 2.5, e) + Math.sin(t * 6) * 0.12, lerp(2.2, 1.1, e))
    return out
  }
  const orbit = (tt: number, o: THREE.Vector3) => {
    const a = -2.25 + (tt - 1.5) * 0.52
    o.set(Math.sin(a) * 3.25, 1.95 + Math.sin(tt * 0.95) * 0.75, Math.cos(a) * 1.55 + 0.55)
    return o
  }
  if (t < 12.5) return orbit(t, out)
  const e = smooth(12.5, 13.8, t)
  orbit(12.5, out)
  out.lerp(LAND, e)
  out.y += Math.sin(e * Math.PI) * 0.35
  return out
}

const trailVert = /* glsl */ `
  attribute float aBirth;
  uniform float uTime;
  uniform float uPixelRatio;
  varying float vLife;
  void main() {
    float age = uTime - aBirth;
    vLife = clamp(1.0 - age / 1.25, 0.0, 1.0);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = (2.0 + (1.0 - vLife) * 7.0) * uPixelRatio * (10.0 / -mv.z) * step(0.0, vLife);
    gl_Position = projectionMatrix * mv;
  }
`
const trailFrag = /* glsl */ `
  varying float vLife;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d) * vLife * 0.85;
    if (a < 0.01) discard;
    gl_FragColor = vec4(vec3(0.55, 0.82, 1.0), a);
  }
`

function Butterfly({ shared }: { shared: Shared }) {
  const group = useRef<THREE.Group>(null)
  const wingL = useRef<THREE.Mesh>(null)
  const wingR = useRef<THREE.Mesh>(null)
  const prev = useRef(new THREE.Vector3(-5.4, 3.4, 2.2))
  const trail = useRef(
    (() => {
      const n = 260
      const g = new THREE.BufferGeometry()
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3))
      g.setAttribute('aBirth', new THREE.BufferAttribute(new Float32Array(n).fill(-10), 1))
      return { geo: g, head: 0, n }
    })(),
  ).current
  const trailMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: trailVert,
        fragmentShader: trailFrag,
        uniforms: {
          uTime: { value: 0 },
          uPixelRatio: { value: Math.min(2, window.devicePixelRatio || 1) },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  )
  const wings = useRef(
    (() => {
      const tex = new THREE.TextureLoader().load('assets/butterfly.webp')
      tex.colorSpace = THREE.SRGBColorSpace
      const mk = (side: 1 | -1) => {
        const g = new THREE.PlaneGeometry(0.92, 0.68)
        g.translate(side * 0.46, 0, 0)
        const uv = g.attributes.uv
        for (let i = 0; i < uv.count; i++) {
          uv.setX(i, side < 0 ? uv.getX(i) * 0.5 : 0.5 + uv.getX(i) * 0.5)
        }
        return g
      }
      return { tex, left: mk(-1), right: mk(1) }
    })(),
  ).current

  useFrame(({ clock }) => {
    const now = clock.elapsedTime
    const t = shared.reduced ? 13.9 : phaseT(shared)
    const pos = butterflyPos(t, new THREE.Vector3())
    const vel = pos.clone().sub(prev.current)
    prev.current.copy(pos)
    const g = group.current
    if (g) {
      g.position.copy(pos)
      const landed = smooth(12.5, 13.8, t)
      const heading = Math.atan2(vel.y, vel.x)
      const targetZ = shared.reduced || landed > 0.9 ? -0.3 : heading - Math.PI / 2
      g.rotation.z += (targetZ - g.rotation.z) * 0.08
      g.rotation.x = lerp(-0.3, -0.62, landed)
      const flapSpeed = lerp(17, 2.4, landed)
      const flapAmp = lerp(0.95, 0.28, landed)
      const flap = Math.sin(now * flapSpeed) * flapAmp + landed * 0.5
      if (wingL.current) wingL.current.rotation.y = flap
      if (wingR.current) wingR.current.rotation.y = -flap
    }
    // sparkle trail spawn
    trailMaterial.uniforms.uTime.value = now
    const posAttr = trail.geo.attributes.position as THREE.BufferAttribute
    const birthAttr = trail.geo.attributes.aBirth as THREE.BufferAttribute
    for (let s = 0; s < 3; s++) {
      const i = trail.head
      trail.head = (trail.head + 1) % trail.n
      posAttr.setXYZ(
        i,
        pos.x + (Math.random() - 0.5) * 0.22,
        pos.y + (Math.random() - 0.5) * 0.22,
        pos.z - 0.1 + (Math.random() - 0.5) * 0.1,
      )
      birthAttr.setX(i, now)
    }
    posAttr.needsUpdate = true
    birthAttr.needsUpdate = true
  })

  return (
    <>
      <group ref={group}>
        <mesh ref={wingL} geometry={wings.left}>
          <meshBasicMaterial map={wings.tex} transparent side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
        <mesh ref={wingR} geometry={wings.right}>
          <meshBasicMaterial map={wings.tex} transparent side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      </group>
      <points geometry={trail.geo} material={trailMaterial} frustumCulled={false} />
    </>
  )
}

/* ---------------- camera rig ---------------- */

function phaseT(shared: Shared) {
  return ((performance.now() - shared.start) / 1000) % LOOP
}

function Rig({ shared }: { shared: Shared }) {
  const { camera, size } = useThree()
  const cur = useRef({ x: 0, y: 0 })
  useFrame(() => {
    const t = shared.reduced ? 5.5 : phaseT(shared)
    ;(window as unknown as { __t: number }).__t = t
    const aspect = size.width / size.height
    const fitDist = Math.max(10.6, 7.15 / aspect)
    const zoomIn = smooth(6.5, 10, t) * (1 - smooth(10.2, 12.5, t))
    const dist = lerp(fitDist, fitDist * 0.4, zoomIn)
    const targetY = lerp(aspect < 0.8 ? 0.5 : 0.1, 1.6, zoomIn)
    const panX = Math.sin(t * 0.55) * 0.35 * zoomIn
    cur.current.x += (shared.mouse.x - cur.current.x) * 0.045
    cur.current.y += (shared.mouse.y - cur.current.y) * 0.045
    camera.position.set(
      panX + cur.current.x * 0.6,
      targetY + 0.25 - cur.current.y * 0.4,
      dist,
    )
    camera.lookAt(panX * 0.6 + cur.current.x * 0.25, targetY, 0)
  })
  return null
}

/* ---------------- app ---------------- */

export default function App() {
  const shared = useRef<Shared>({
    start: performance.now(),
    mouse: { x: 0, y: 0 },
    reduced:
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  }).current
  const [fade, setFade] = useState(1)
  const downAt = useRef<{ x: number; y: number; t: number } | null>(null)

  useEffect(() => {
    let raf = 0
    const tick = () => {
      const t = shared.reduced ? 5.5 : phaseT(shared)
      setFade(shared.reduced ? 0 : Math.max(1 - smooth(0, 0.5, t), smooth(13.9, 14.45, t)))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [shared])

  const onPointerMove = (e: React.PointerEvent) => {
    shared.mouse.x = (e.clientX / window.innerWidth) * 2 - 1
    shared.mouse.y = (e.clientY / window.innerHeight) * 2 - 1
  }
  const onPointerDown = (e: React.PointerEvent) => {
    downAt.current = { x: e.clientX, y: e.clientY, t: performance.now() }
    onPointerMove(e)
  }
  const onPointerUp = (e: React.PointerEvent) => {
    const d = downAt.current
    downAt.current = null
    if (
      d &&
      performance.now() - d.t < 280 &&
      Math.hypot(e.clientX - d.x, e.clientY - d.y) < 9
    ) {
      shared.start = performance.now()
    }
  }

  return (
    <main
      className="fixed inset-0 cursor-pointer bg-black"
      style={{ touchAction: 'none' }}
      onPointerMove={onPointerMove}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
    >
      <Canvas
        dpr={[1, 2]}
        camera={{ fov: 42, position: [0, 0.35, 11], near: 0.1, far: 60 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        style={{ position: 'absolute', inset: 0 }}
      >
        <color attach="background" args={['#000000']} />
        <Glow />
        <Dust />
        <Bouquet shared={shared} />
        <Butterfly shared={shared} />
        <Rig shared={shared} />
      </Canvas>
      <div
        className="pointer-events-none absolute inset-0 bg-black"
        style={{ opacity: fade }}
      />
      <div className="pointer-events-none absolute bottom-4 left-5 text-[11px] tracking-[0.18em] text-white/50">
        ily ily ilu so much chotuuu
      </div>
    </main>
  )
}
