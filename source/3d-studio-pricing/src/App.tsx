import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import Island from './components/Island'

const BASE_PRICE = 2660
const RUSH_PRICE = 3180
const CHECKLIST = [
  'Boundless iterations',
  'Cinema 8K mastergrade',
  'Bespoke 3D materials',
  'Dedicated render engineer 24/7',
]

const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3)

export default function App() {
  const [rush, setRush] = useState(true)
  const [price, setPrice] = useState(RUSH_PRICE)
  const [reducedMotion] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  const pointer = useRef({ x: 0, y: 0 })
  const glCanvas = useRef<HTMLCanvasElement | null>(null)
  const reflectionRef = useRef<HTMLCanvasElement>(null)
  const headRef = useRef<HTMLDivElement>(null)
  const priceRef = useRef(RUSH_PRICE)

  // Pointer tracking for island parallax + headline counter-drift.
  useEffect(() => {
    const move = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', move)
    return () => window.removeEventListener('pointermove', move)
  }, [])

  // Headline drifts ~4px against the cursor for depth.
  useEffect(() => {
    if (reducedMotion) return
    let raf = 0
    const tick = () => {
      if (headRef.current) {
        headRef.current.style.transform = `translate(${(-pointer.current.x * 4).toFixed(2)}px, ${(-pointer.current.y * 4).toFixed(2)}px)`
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [reducedMotion])

  // Animated price count: 0.5s ease-out when the toggle flips.
  useEffect(() => {
    const target = rush ? RUSH_PRICE : BASE_PRICE
    if (reducedMotion || priceRef.current === target) {
      priceRef.current = target
      setPrice(target)
      return
    }
    const from = priceRef.current
    const start = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / 500)
      const v = Math.round(from + (target - from) * easeOutCubic(p))
      priceRef.current = v
      setPrice(v)
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [rush, reducedMotion])

  // Mirrored reflection: copies the WebGL canvas, flipped + blurred via CSS.
  useEffect(() => {
    let raf = 0
    let frame = 0
    const draw = () => {
      frame++
      const src = glCanvas.current
      const dst = reflectionRef.current
      if (src && dst && frame % 3 === 0) {
        const w = dst.clientWidth
        const h = dst.clientHeight
        if (dst.width !== w || dst.height !== h) {
          dst.width = w
          dst.height = h
        }
        const ctx = dst.getContext('2d')
        if (ctx) {
          ctx.clearRect(0, 0, w, h)
          ctx.save()
          ctx.translate(0, h)
          ctx.scale(1, -1)
          // Draw the lower island region of the scene, mirrored.
          ctx.drawImage(src, 0, 0, w, h)
          ctx.restore()
        }
      }
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <main className="relative h-[100svh] w-full overflow-hidden bg-black text-white">
      {/* Warm brown radial glow behind the headline, upper-left. */}
      <div
        aria-hidden
        className="pointer-events-none absolute -left-40 -top-40 z-0 h-[34rem] w-[34rem] rounded-full opacity-60"
        style={{ background: 'radial-gradient(circle, rgba(120,72,32,0.55) 0%, rgba(120,72,32,0.12) 45%, transparent 70%)' }}
      />

      {/* Headline */}
      <div ref={headRef} className="absolute left-5 top-6 z-20 md:left-10 md:top-10">
        <motion.h1
          className="headline"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="block">Studio</span>
          <motion.span
            className="block"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          >
            rate
          </motion.span>
        </motion.h1>
        <motion.p
          className="mt-4 max-w-[16rem] text-[13px] leading-relaxed text-white/50 md:max-w-xs"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.5 }}
        >
          One floating island. One price. Every render, graded for cinema.
        </motion.p>
      </div>

      {/* Credit micro-label */}
      <p className="absolute right-5 top-6 z-20 hidden text-[10px] font-medium uppercase tracking-[0.3em] text-white/40 md:right-10 md:top-10 md:block">
        Experiment 005 — KRYAN
      </p>

      {/* Floating island — centre-right, overlapping the headline's lower area */}
      <motion.div
        className="absolute right-0 top-[15%] z-10 h-[46%] w-full md:top-[6%] md:h-[62%] md:w-[74%]"
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.2, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
      >
        <Island
          pointer={pointer}
          reducedMotion={reducedMotion}
          onCanvasReady={(el) => {
            glCanvas.current = el
          }}
        />
      </motion.div>

      {/* Pricing bar */}
      <motion.div
        className="absolute inset-x-0 bottom-[64px] z-20 border-t border-white/10 bg-[#0c0c0c]/90 backdrop-blur-md"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="mx-auto flex max-w-[1600px] flex-col gap-3 px-5 py-3 md:flex-row md:items-stretch md:gap-6 md:px-10 md:py-4">
          {/* Add-on box */}
          <div className="rounded-xl border border-white/15 p-3 md:w-[340px] md:p-4">
            <p className="text-[14px] font-medium text-white">Want cinematic fidelity?</p>
            <p className="mt-1 text-[12.5px] leading-relaxed text-white/50">
              Activate photorealistic global illumination with sub-surface scattering and volumetric
              atmospheric depth.
            </p>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-[13px] font-semibold text-[#c8f542]">+$520</span>
              <label className="flex cursor-pointer items-center gap-2.5">
                <span className="text-[13px] text-white/70">Rush-mode</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={rush}
                  aria-label="Rush-mode"
                  onClick={() => setRush((v) => !v)}
                  className={`relative h-7 w-12 rounded-full transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c8f542] ${
                    rush ? 'bg-[#c8f542]' : 'bg-[#3a3a3a]'
                  }`}
                >
                  <span
                    className={`absolute top-[3px] h-[22px] w-[22px] rounded-full bg-[#111] shadow transition-all duration-300 ease-in-out ${
                      rush ? 'left-[23px]' : 'left-[3px] bg-white/80'
                    }`}
                  />
                </button>
              </label>
            </div>
          </div>

          {/* Price */}
          <div className="flex items-end gap-2 md:flex-col md:items-start md:justify-center md:pl-2">
            <p className="price-num">
              ${price.toLocaleString('en-US')}
              <span className="ml-1 text-[15px] font-normal text-white/45">/deliver</span>
            </p>
            <p className="pb-1 text-[12px] text-white/40 md:pb-0">
              {rush ? 'Rush rate applied' : 'Standard rate — no rush surcharge'}
            </p>
          </div>

          {/* Checklist */}
          <ul className="grid flex-1 grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2 md:content-center">
            {CHECKLIST.map((item) => (
              <li key={item} className="flex items-center gap-2.5 text-[13px] text-white/65">
                <span className="check-dot">✓</span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* Bottom row: delivery window + CTA */}
        <div className="mx-auto flex max-w-[1600px] items-center justify-between border-t border-white/5 px-5 py-3 md:px-10">
          <p className="text-[13px] text-white/55">
            <span className="mr-2 text-white/30">Delivery</span>
            {rush ? '12–36 hours' : '3–5 days'}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="rounded-full bg-[#c8f542] px-5 py-2.5 text-[13.5px] font-semibold text-black transition-transform duration-200 hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0"
            >
              Start a brief
            </button>
            <button
              type="button"
              aria-label="Open brief"
              className="flex h-[42px] w-[42px] items-center justify-center rounded-lg bg-[#c8f542] text-[18px] font-semibold text-black transition-transform duration-200 hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0"
            >
              ↗
            </button>
          </div>
        </div>
      </motion.div>

      {/* Glossy-floor reflection strip */}
      <div className="absolute inset-x-0 bottom-0 z-10 h-[64px] overflow-hidden" aria-hidden>
        <canvas ref={reflectionRef} className="reflection-canvas h-full w-full" />
      </div>
    </main>
  )
}
