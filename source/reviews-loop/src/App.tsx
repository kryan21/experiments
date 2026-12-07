import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { REVIEWS, type Review } from './data'
import { startSmoke } from './smoke'

/* The red board's filmstrip speed — slow, stately gallery drift, constant —
   no easing, no hover pause. */
const SPEED = 32
const GAP = 4

function Stars() {
  return <span className="stars">★★★★★</span>
}

function ReviewCard({
  review,
  sizeClass,
  large,
}: {
  review: Review
  sizeClass: string
  large?: boolean
}) {
  return (
    <article className={`review-card ${sizeClass}`}>
      <Stars />
      <p className={`quote ${large ? 'text-[15px] leading-relaxed' : ''}`}>{review.quote}</p>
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

/* Mixed-size collage, measured from the reference board:
   top/bottom = wide landscape tiles of varying widths;
   sides = tall portrait tiles (one big + one shorter on the left, two tall on the right). */
const TOP_SIZES = [
  'h-[140px] w-[200px] md:h-[170px] md:w-[360px]',
  'h-[140px] w-[200px] md:h-[170px] md:w-[280px]',
  'h-[140px] w-[200px] md:h-[170px] md:w-[340px]',
  'h-[140px] w-[200px] md:h-[170px] md:w-[260px]',
  'h-[140px] w-[200px] md:h-[170px] md:w-[300px]',
]
const BOTTOM_SIZES = [
  'h-[140px] w-[200px] md:h-[170px] md:w-[300px]',
  'h-[140px] w-[200px] md:h-[170px] md:w-[360px]',
  'h-[140px] w-[200px] md:h-[170px] md:w-[280px]',
  'h-[140px] w-[200px] md:h-[170px] md:w-[340px]',
  'h-[140px] w-[200px] md:h-[170px] md:w-[260px]',
]
const LEFT_SIZES = [
  'h-[330px] w-[240px]',
  'h-[220px] w-[240px]',
  'h-[300px] w-[240px]',
  'h-[260px] w-[240px]',
]
const RIGHT_SIZES = [
  'h-[300px] w-[240px]',
  'h-[300px] w-[240px]',
  'h-[330px] w-[240px]',
  'h-[280px] w-[240px]',
]

export default function App() {
  const [reducedMotion] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [opened, setOpened] = useState(false)
  const sectionRef = useRef<HTMLElement>(null)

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
  const smokeRef = useRef<HTMLCanvasElement>(null)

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

  // Random red smoke drifting behind the centre title (off under reduced motion).
  useEffect(() => {
    if (reducedMotion) return
    const canvas = smokeRef.current
    if (!canvas) return
    const stop = startSmoke(canvas)
    return stop
  }, [reducedMotion])

  // The red cover opens once, when the reviews section is scrolled into view.
  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    if (reducedMotion) {
      setOpened(true)
      return
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setOpened(true)
          io.disconnect()
        }
      },
      { threshold: 0.35 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [reducedMotion])

  const topItems = [0, 1, 2, 3, 4]
  const bottomItems = [5, 6, 7, 8, 9]
  const leftItems = [10, 11, 5, 3]
  const rightItems = [2, 7, 9, 4]

  const half = (items: number[], sizes: string[], tall?: boolean) => (
    <>
      {items.map((idx, i) => (
        <ReviewCard key={idx} review={REVIEWS[idx]} sizeClass={sizes[i]} large={tall} />
      ))}
    </>
  )

  return (
    <div className="bg-black text-white">
      {/* Hero above the fold — so "scroll to the reviews" is real */}
      <header className="flex h-[100svh] flex-col items-center justify-center px-4 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.45em] text-[#ff1e3c]">
          KRYAN · Experiment 006
        </p>
        <h1
          className="mt-4 text-white"
          style={{
            fontFamily: "'Playfair Display', Georgia, serif",
            fontWeight: 700,
            fontSize: 'clamp(2.4rem, 6vw, 4.5rem)',
            lineHeight: 1.05,
          }}
        >
          The reviews loop
        </h1>
        <p className="mt-4 max-w-sm text-[14px] leading-relaxed text-white/55">
          Scroll down — the red screen opens on the reviews.
        </p>
        <p className="mt-10 animate-bounce text-[22px] text-white/60">↓</p>
      </header>

      {/* The reviews section */}
      <section
        id="reviews"
        ref={sectionRef}
        className="relative h-[100svh] w-full overflow-hidden bg-black"
      >
        {/* Top strip — travels RIGHT */}
        <div className="absolute inset-x-0 top-0 z-0 h-[140px] overflow-hidden md:h-[170px]">
          <div ref={topTrack} className="flex gap-1 will-change-transform">
            <div ref={topHalf} className="flex gap-1">
              {half(topItems, TOP_SIZES)}
            </div>
            <div className="flex gap-1" aria-hidden>
              {half(topItems, TOP_SIZES)}
            </div>
          </div>
        </div>

        {/* Bottom strip — travels LEFT */}
        <div className="absolute inset-x-0 bottom-0 z-0 h-[140px] overflow-hidden md:h-[170px]">
          <div ref={bottomTrack} className="flex gap-1 will-change-transform">
            <div ref={bottomHalf} className="flex gap-1">
              {half(bottomItems, BOTTOM_SIZES)}
            </div>
            <div className="flex gap-1" aria-hidden>
              {half(bottomItems, BOTTOM_SIZES)}
            </div>
          </div>
        </div>

        {/* Left strip — travels UP, full height so its cards cross the corner cells
            visibly, painting over the horizontal strips at the corners.
            Desktop only: on phones the rectangle collapses to the two rows + centre. */}
        <div className="absolute bottom-0 left-0 top-0 z-[2] hidden overflow-hidden md:block md:w-[240px]">
          <div ref={leftTrack} className="flex flex-col gap-1 will-change-transform">
            <div ref={leftHalf} className="flex flex-col gap-1">
              {half(leftItems, LEFT_SIZES, true)}
            </div>
            <div className="flex flex-col gap-1" aria-hidden>
              {half(leftItems, LEFT_SIZES, true)}
            </div>
          </div>
        </div>

        {/* Right strip — travels DOWN, full height, same corner-crossing as left */}
        <div className="absolute bottom-0 right-0 top-0 z-[2] hidden overflow-hidden md:block md:w-[240px]">
          <div ref={rightTrack} className="flex flex-col gap-1 will-change-transform">
            <div ref={rightHalf} className="flex flex-col gap-1">
              {half(rightItems, RIGHT_SIZES, true)}
            </div>
            <div className="flex flex-col gap-1" aria-hidden>
              {half(rightItems, RIGHT_SIZES, true)}
            </div>
          </div>
        </div>

        {/* Red smoke — above the strips, below the centre text, so the title
            stays crisp over the billowing clouds like in the reference */}
        <canvas
          ref={smokeRef}
          aria-hidden
          className="pointer-events-none absolute inset-0 z-[5] h-full w-full"
        />

        {/* Fixed centre — the void the loop travels around */}
        <div className="pointer-events-none absolute bottom-[140px] left-0 right-0 top-[140px] z-10 flex items-center justify-center md:bottom-[170px] md:left-[240px] md:right-[240px] md:top-[170px]">
          <motion.div
            className="max-w-xl px-4 text-center"
            initial={{ opacity: 0, y: 18 }}
            animate={opened ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.45em] text-[#ff1e3c] md:text-xs">
              Reviews
            </p>
            <h2
              className="mt-3 text-white"
              style={{
                fontFamily: "'Playfair Display', Georgia, serif",
                fontWeight: 700,
                fontSize: 'clamp(2.6rem, 6.5vw, 5.2rem)',
                lineHeight: 1.02,
              }}
            >
              Word of mouth
            </h2>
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

        {/* The red "Word of mouth" screen — a centred rectangle INSIDE the frame,
            like the reference's red title card (black margins all around it, the
            loop gliding visibly around it). On scroll into view it splits open
            in the middle and slides apart, tearing the title in two, and fades
            away — revealing the centre underneath. */}
        <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center">
          <div className="relative h-[55%] w-[min(62%,760px)]">
            <motion.div
              data-cover-half="left"
              className="absolute inset-y-0 left-0 w-1/2 overflow-hidden bg-[#ff1e3c]"
              initial={{ x: '0%', opacity: 1 }}
              animate={
                opened ? { x: '-170%', opacity: 0 } : { x: '0%', opacity: 1 }
              }
              transition={{
                x: { duration: 0.9, ease: [0.65, 0, 0.35, 1] },
                opacity: { duration: 0.4, delay: 0.5 },
              }}
            >
              <div className="absolute left-0 top-0 flex h-full w-[200%] flex-col items-center justify-center px-4 text-center">
                <p className="text-[11px] font-bold uppercase tracking-[0.45em] text-black/70">
                  Reviews
                </p>
                <p
                  className="mt-2 whitespace-nowrap font-extrabold leading-none text-black"
                  style={{ fontSize: 'clamp(1.6rem, 5vw, 4rem)' }}
                >
                  Word of mouth
                </p>
              </div>
            </motion.div>
            <motion.div
              data-cover-half="right"
              className="absolute inset-y-0 right-0 w-1/2 overflow-hidden bg-[#ff1e3c]"
              initial={{ x: '0%', opacity: 1 }}
              animate={
                opened ? { x: '170%', opacity: 0 } : { x: '0%', opacity: 1 }
              }
              transition={{
                x: { duration: 0.9, ease: [0.65, 0, 0.35, 1] },
                opacity: { duration: 0.4, delay: 0.5 },
              }}
            >
              <div className="absolute right-0 top-0 flex h-full w-[200%] flex-col items-center justify-center px-4 text-center">
                <p className="text-[11px] font-bold uppercase tracking-[0.45em] text-black/70">
                  Reviews
                </p>
                <p
                  className="mt-2 whitespace-nowrap font-extrabold leading-none text-black"
                  style={{ fontSize: 'clamp(1.6rem, 5vw, 4rem)' }}
                >
                  Word of mouth
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Footer below — so there is room to scroll past the section */}
      <footer className="flex h-[40svh] flex-col items-center justify-center px-4 text-center">
        <p className="text-[11px] uppercase tracking-[0.45em] text-white/35">
          Crafted by KRYAN
        </p>
      </footer>
    </div>
  )
}
