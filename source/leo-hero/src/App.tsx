import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import Scene, { type MouseRef } from './Scene'
import Sections, { wa } from './Sections'

const TINY_LABELS = [
  { text: 'LF_020', left: '12%', top: '9%', rotate: 0 },
  { text: 'LF_021', left: '30%', top: '16%', rotate: -90 },
  { text: 'LF_018', left: '63%', top: '8%', rotate: 0 },
  { text: 'LF_005', left: '82%', top: '15%', rotate: 90 },
  { text: 'LF_003', left: '45%', top: '18%', rotate: 0 },
]

export default function App() {
  const mouse = useRef<MouseRef>({ x: 0, y: 0 })
  const frameRef = useRef<HTMLDivElement>(null)
  const heroRef = useRef<HTMLElement>(null)
  const [heroActive, setHeroActive] = useState(true)
  const [menuOpen, setMenuOpen] = useState(false)
  const [coords, setCoords] = useState({ x: 0.5, y: 0.5 })
  const [reduced] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  // Smooth DOM parallax via CSS vars, lerped in rAF.
  useEffect(() => {
    if (reduced) return
    let raf = 0
    const cur = { x: 0, y: 0 }
    const tick = () => {
      cur.x += (mouse.current.x - cur.x) * 0.05
      cur.y += (mouse.current.y - cur.y) * 0.05
      const el = frameRef.current
      if (el) {
        el.style.setProperty('--mx', cur.x.toFixed(4))
        el.style.setProperty('--my', cur.y.toFixed(4))
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [reduced])

  // Pause the 3D render loop once the hero is scrolled past.
  useEffect(() => {
    const el = heroRef.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => setHeroActive(entry.isIntersecting),
      { threshold: 0.02 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const go = (id: string) => {
    setMenuOpen(false)
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  const onMouseMove = (e: React.MouseEvent) => {
    const r = (e.currentTarget as HTMLDivElement).getBoundingClientRect()
    const nx = (e.clientX - r.left) / r.width
    const ny = (e.clientY - r.top) / r.height
    mouse.current.x = nx * 2 - 1
    mouse.current.y = -(ny * 2 - 1)
    setCoords({ x: nx, y: ny })
  }

  return (
    <main className="bg-black">
      <section
        ref={heroRef}
        className="relative h-[100svh] touch-pan-y bg-black p-2 sm:p-3.5"
        aria-label="Leo Fitness Gym"
      >
      <div
        ref={frameRef}
        onMouseMove={onMouseMove}
        className="hud-frame relative h-full w-full overflow-hidden bg-[#0a0703]"
        style={{ '--mx': 0, '--my': 0 } as React.CSSProperties}
      >
        {/* 3D scene: ember aurora, marquee, gold lion emblem + ring, smoke */}
        <motion.div
          className="absolute inset-0"
          initial={{ filter: 'brightness(0.3) saturate(0.55)' }}
          animate={{ filter: 'brightness(1) saturate(1)' }}
          transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <Scene mouse={mouse} reduced={reduced} active={heroActive} />
        </motion.div>

        {/* Bottom headline, split around the figure */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-[5%] z-10 flex items-end justify-between px-[4%] font-display font-extrabold uppercase leading-none text-white"
          style={{
            fontSize: 'clamp(30px, 7.4vw, 118px)',
            transform:
              'translate(calc(var(--mx) * -16px), calc(var(--my) * 10px))',
          }}
        >
          <span>LEO</span>
          <span>FITNESS</span>
        </div>

        {/* Front smoke drifts over the headline edges */}
        <img
          src="assets/smoke.webp"
          alt=""
          draggable={false}
          className="pointer-events-none absolute -bottom-[6%] left-[-80%] z-20 w-[260%] max-w-none select-none opacity-[0.55] sm:-bottom-[25%] sm:left-[-18%] sm:w-[136%] sm:opacity-50"
          style={{
            transform:
              'translate(calc(var(--mx) * 26px), calc(var(--my) * -8px)) scaleX(-1)',
          }}
        />

        {/* Tiny scattered labels */}
        {TINY_LABELS.map((l, i) => (
          <span
            key={l.text}
            className={`pointer-events-none absolute z-10 font-mono text-[9px] tracking-[0.2em] text-white/60 ${
              i === 0 || i === 2 ? 'block' : 'hidden md:block'
            }`}
            style={{ left: l.left, top: l.top, transform: `rotate(${l.rotate}deg)` }}
          >
            {l.text}
          </span>
        ))}

        {/* Top bar */}
        <div className="absolute inset-x-0 top-0 z-30 flex items-start justify-between p-5 sm:p-7">
          <div className="flex items-center gap-3">
            <span className="striped-pill block h-4 w-9 rounded-full border border-white/70" />
            <span className="hidden font-mono text-[11px] tracking-[0.3em] text-white sm:inline">EST. HASSAN</span>
          </div>
          <button
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            className="flex items-center gap-3 text-white"
          >
            <span className="font-mono text-[11px] tracking-[0.3em]">MENU</span>
            <span className="flex flex-col gap-[5px]">
              <span className="block h-px w-6 bg-white" />
              <span className="block h-px w-6 bg-white" />
            </span>
          </button>
        </div>

        {/* Top-center notch */}
        <div className="hud-notch-top absolute left-1/2 top-0 z-30 -translate-x-1/2 bg-black px-12 pb-2.5 pt-2">
          <span className="font-display text-[13px] font-bold tracking-[0.45em] text-white">
            LEO
          </span>
        </div>

        {/* Side copy */}
        <div className="absolute left-7 top-[44%] z-30 hidden font-mono text-[10px] leading-[1.9] tracking-[0.25em] text-white/85 md:block">
          <p>+++</p>
          <p>TRAIN LIKE A LION</p>
          <p>ROAR</p>
        </div>
        <div className="absolute right-7 top-[44%] z-30 hidden text-right font-mono text-[10px] leading-[1.9] tracking-[0.25em] text-white/85 md:block">
          <p>+++</p>
          <p>NO EXCUSES</p>
          <p>ONLY RESULTS</p>
        </div>

        {/* Side rails with dots + mid notches */}
        {(['left-3', 'right-3'] as const).map((side) => (
          <div
            key={side}
            className={`absolute ${side} top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center gap-3 md:flex`}
          >
            <span className="block h-16 w-px bg-white/35" />
            <span className="block h-1.5 w-1.5 rounded-full bg-white/80" />
            <span className="block h-1.5 w-1.5 rounded-full bg-white/40" />
            <span className="block h-1.5 w-1.5 rounded-full bg-white/80" />
            <span className="block h-16 w-px bg-white/35" />
          </div>
        ))}

        {/* Corner brackets */}
        <span className="absolute left-4 top-4 z-30 block h-6 w-6 border-l border-t border-white/50" />
        <span className="absolute right-4 top-4 z-30 block h-6 w-6 border-r border-t border-white/50" />
        <span className="absolute bottom-4 left-4 z-30 block h-6 w-6 border-b border-l border-white/50" />
        <span className="absolute bottom-4 right-4 z-30 block h-6 w-6 border-b border-r border-white/50" />

        {/* Join button */}
        <motion.button
          onClick={() => go('join')}
          className="hud-button absolute bottom-[14%] left-1/2 sm:bottom-[6.5%] z-40 flex -translate-x-1/2 items-stretch overflow-hidden bg-black text-white shadow-[0_0_40px_rgba(212,160,23,0.35)]"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.98 }}
        >
          <span className="whitespace-nowrap px-6 py-3.5 font-mono text-[12px] tracking-[0.35em] sm:px-8">
            JOIN NOW
          </span>
          <span className="flex items-center bg-[#d4a017] px-4 font-mono text-[13px] font-bold tracking-tighter text-black">
            &gt;&gt;&gt;
          </span>
        </motion.button>

        {/* Bottom-center coordinate readout */}
        <div className="hud-notch-bottom absolute bottom-0 left-1/2 z-30 -translate-x-1/2 bg-black px-10 pb-2 pt-2.5">
          <span className="whitespace-nowrap font-mono text-[10px] tracking-[0.2em] text-white/80">
            X .{coords.x.toFixed(4).slice(2)} // Y .{coords.y.toFixed(4).slice(2)}
          </span>
        </div>

        {/* Experiment tag */}
        <p className="absolute bottom-5 right-14 z-30 hidden font-mono text-[9px] uppercase tracking-[0.35em] text-white/40 lg:block">
          Experiment 010 — KRYAN
        </p>

        {/* Scroll cue */}
        <button
          onClick={() => go('programs')}
          aria-label="Scroll to programs"
          className="absolute bottom-5 left-14 z-30 hidden items-center gap-2 font-mono text-[9px] uppercase tracking-[0.35em] text-white/50 transition hover:text-[#f5c542] lg:flex"
        >
          Scroll <span className="animate-bounce">↓</span>
        </button>
      </div>

      {/* Menu overlay, HUD style */}
      {menuOpen && (
        <div className="fixed inset-0 z-[60] flex flex-col bg-black/92 backdrop-blur-sm">
          <div className="flex items-center justify-between p-5 sm:p-7">
            <span className="font-display text-[13px] font-bold tracking-[0.45em] text-white">
              LEO <span className="text-[#f5c542]">FITNESS</span>
            </span>
            <button
              onClick={() => setMenuOpen(false)}
              aria-label="Close menu"
              className="font-mono text-[11px] tracking-[0.3em] text-white"
            >
              CLOSE ✕
            </button>
          </div>
          <nav className="flex flex-1 flex-col items-start justify-center gap-2 px-8 sm:px-14">
            {[
              ['Programs', 'programs'],
              ['Coach', 'coach'],
              ['Gallery', 'gallery'],
              ['Reviews', 'reviews'],
              ['Visit', 'visit'],
              ['Join Now', 'join'],
            ].map(([label, id], i) => (
              <motion.button
                key={id}
                initial={{ opacity: 0, x: -28 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.06, duration: 0.45 }}
                onClick={() => go(id)}
                className="group flex items-baseline gap-4 text-left"
              >
                <span className="font-mono text-[10px] tracking-[0.3em] text-[#f5c542]">
                  0{i + 1}
                </span>
                <span className="font-display text-4xl font-extrabold uppercase leading-tight text-white transition group-hover:text-[#f5c542] sm:text-6xl">
                  {label}
                </span>
              </motion.button>
            ))}
            <a
              href={wa('Hi Leo Fitness Gym, I want to join. Please share membership details.')}
              target="_blank"
              rel="noreferrer"
              className="mt-8 font-mono text-[11px] tracking-[0.3em] text-[#25d366]"
            >
              WHATSAPP 080886 98383 &gt;&gt;&gt;
            </a>
          </nav>
        </div>
      )}
      </section>

      <Sections />
    </main>
  )
}
