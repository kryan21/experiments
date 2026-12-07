import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { REVIEWS, type Review } from './data'

/* The red board's filmstrip speed, ~50 px/s, constant — no easing, no hover pause. */
const SPEED = 48
const GAP = 4

function Stars() {
  return <span className="stars">★★★★★</span>
}

function ReviewCard({ review, tall }: { review: Review; tall?: boolean }) {
  return (
    <article className={`review-card ${tall ? 'h-[220px] w-[150px] md:h-[300px] md:w-[210px]' : 'h-[140px] w-[240px] md:h-[170px] md:w-[300px]'}`}>
      <Stars />
      <p className="quote">{review.quote}</p>
      <footer className="flex items-center gap-2.5">
        <span className="avatar">{review.initials}</span>
        <span className="min-w-0">
          <span className="block truncate text-[13px] font-semibold text-white">{review.name}</span>
          <span className="block truncate text-[11px] text-white/45">{review.role}</span>
        </span>
      </footer>
    </article>
  )
}

export default function App() {
  const [reducedMotion] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  // One track + one half per strip; the wrap length is the half's size + the seam gap.
  const topTrack = useRef<HTMLDivElement>(null)
  const topHalf = useRef<HTMLDivElement>(null)
  const bottomTrack = useRef<HTMLDivElement>(null)
  const bottomHalf = useRef<HTMLDivElement>(null)
  const leftTrack = useRef<HTMLDivElement>(null)
  const leftHalf = useRef<HTMLDivElement>(null)
  const rightTrack = useRef<HTMLDivElement>(null)
  const rightHalf = useRef<HTMLDivElement>(null)
  const wraps = useRef({ top: 0, bottom: 0, left: 0, right: 0 })

  useEffect(() => {
    const measure = () => {
      wraps.current = {
        top: (topHalf.current?.offsetWidth ?? 0) + GAP,
        bottom: (bottomHalf.current?.offsetWidth ?? 0) + GAP,
        left: (leftHalf.current?.offsetHeight ?? 0) + GAP,
        right: (rightHalf.current?.offsetHeight ?? 0) + GAP,
      }
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  // Single clock drives all four strips at the same constant speed.
  useEffect(() => {
    if (reducedMotion) return
    let raf = 0
    let last = performance.now()
    let dist = 0
    const setX = (el: HTMLDivElement | null, x: number) => {
      if (el) el.style.transform = `translateX(${x.toFixed(1)}px)`
    }
    const setY = (el: HTMLDivElement | null, y: number) => {
      if (el) el.style.transform = `translateY(${y.toFixed(1)}px)`
    }
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      dist += SPEED * dt
      const w = wraps.current
      if (w.top > 0) setX(topTrack.current, (dist % w.top) - w.top) // → right
      if (w.bottom > 0) setX(bottomTrack.current, -(dist % w.bottom)) // ← left
      if (w.left > 0) setY(leftTrack.current, -(dist % w.left)) // ↑ up
      if (w.right > 0) setY(rightTrack.current, (dist % w.right) - w.right) // ↓ down
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [reducedMotion])

  const topItems = REVIEWS.slice(0, 8)
  const bottomItems = REVIEWS.slice(4, 12)
  const leftItems = REVIEWS.slice(0, 4)
  const rightItems = REVIEWS.slice(8, 12)

  return (
    <main className="relative h-[100svh] w-full overflow-hidden bg-black text-white">
      {/* Top strip — travels RIGHT */}
      <div className="absolute inset-x-0 top-0 z-0 h-[140px] overflow-hidden md:h-[170px]">
        <div ref={topTrack} className="flex gap-1 will-change-transform">
          <div ref={topHalf} className="flex gap-1">
            {topItems.map((r, i) => (
              <ReviewCard key={i} review={r} />
            ))}
          </div>
          <div className="flex gap-1" aria-hidden>
            {topItems.map((r, i) => (
              <ReviewCard key={i} review={r} />
            ))}
          </div>
        </div>
      </div>

      {/* Bottom strip — travels LEFT */}
      <div className="absolute inset-x-0 bottom-0 z-0 h-[140px] overflow-hidden md:h-[170px]">
        <div ref={bottomTrack} className="flex gap-1 will-change-transform">
          <div ref={bottomHalf} className="flex gap-1">
            {bottomItems.map((r, i) => (
              <ReviewCard key={i} review={r} />
            ))}
          </div>
          <div className="flex gap-1" aria-hidden>
            {bottomItems.map((r, i) => (
              <ReviewCard key={i} review={r} />
            ))}
          </div>
        </div>
      </div>

      {/* Left strip — travels UP (above the horizontal strips at the corners).
          Desktop only: on phones the rectangle collapses to the two rows + centre. */}
      <div className="absolute bottom-[140px] left-0 top-[140px] z-[1] hidden w-[150px] overflow-hidden md:bottom-[170px] md:top-[170px] md:block md:w-[210px]">
        <div ref={leftTrack} className="flex flex-col gap-1 will-change-transform">
          <div ref={leftHalf} className="flex flex-col gap-1">
            {leftItems.map((r, i) => (
              <ReviewCard key={i} review={r} tall />
            ))}
          </div>
          <div className="flex flex-col gap-1" aria-hidden>
            {leftItems.map((r, i) => (
              <ReviewCard key={i} review={r} tall />
            ))}
          </div>
        </div>
      </div>

      {/* Right strip — travels DOWN (desktop only, same as left) */}
      <div className="absolute bottom-[140px] right-0 top-[140px] z-[1] hidden w-[150px] overflow-hidden md:bottom-[170px] md:top-[170px] md:block md:w-[210px]">
        <div ref={rightTrack} className="flex flex-col gap-1 will-change-transform">
          <div ref={rightHalf} className="flex flex-col gap-1">
            {rightItems.map((r, i) => (
              <ReviewCard key={i} review={r} tall />
            ))}
          </div>
          <div className="flex flex-col gap-1" aria-hidden>
            {rightItems.map((r, i) => (
              <ReviewCard key={i} review={r} tall />
            ))}
          </div>
        </div>
      </div>

      {/* Fixed centre — the void the loop travels around */}
      <div className="pointer-events-none absolute bottom-[140px] left-0 right-0 top-[140px] z-10 flex items-center justify-center md:bottom-[170px] md:left-[210px] md:right-[210px] md:top-[170px]">
        <motion.div
          className="max-w-xl px-4 text-center"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.45em] text-[#ff1e3c] md:text-xs">
            Reviews
          </p>
          <h1
            className="mt-3 text-white"
            style={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontWeight: 700,
              fontSize: 'clamp(2.6rem, 6.5vw, 5.2rem)',
              lineHeight: 1.02,
            }}
          >
            Word of mouth
          </h1>
          <p className="mx-auto mt-4 max-w-sm text-[13px] leading-relaxed text-white/55 md:text-sm">
            Real words from the people we built for — photographers, clinics, institutes and
            studios.
          </p>
          <p className="mt-4 text-[13px] text-white/75">
            <span className="mr-2 text-[#ff1e3c]">★★★★★</span>5.0 · 40+ projects delivered
          </p>
          <button
            type="button"
            className="pointer-events-auto mt-6 rounded-full border border-white/50 px-6 py-2.5 text-[11px] font-medium uppercase tracking-[0.3em] text-white transition-colors duration-200 hover:bg-white hover:text-black"
          >
            See all reviews
          </button>
          <p className="mt-8 text-[10px] uppercase tracking-[0.3em] text-white/25">
            Experiment 006 — KRYAN
          </p>
        </motion.div>
      </div>
    </main>
  )
}
