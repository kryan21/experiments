import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

const SLIDES = [
  { src: 'assets/hero-red.webp', alt: 'Bride in a red lehenga with gold jewellery', pos: '34% center' },
  { src: 'assets/hero-ivory.webp', alt: 'Couple in ivory and gold laughing together', pos: 'center' },
  { src: 'assets/hero-bw1.webp', alt: 'Black and white close portrait of a couple', pos: 'center' },
  { src: 'assets/hero-colour2.webp', alt: 'Couple before pale palace arches under a bright sky', pos: '34% center' },
  { src: 'assets/hero-bw2.webp', alt: 'Grainy black and white portrait of a smiling couple', pos: 'center' },
]

const NAV = ['Photography', 'Films', 'Contact Us', 'Editorial']
const MORE = ['Careers', 'Travel', 'Backyard']

declare global {
  interface Window {
    __slide?: number
  }
}

function InstagramIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.4" cy="6.6" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  )
}
function FacebookIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  )
}
function TwitterIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 4c-.8.4-1.7.6-2.6.8A4.1 4.1 0 0 0 21.2 2.6a8.2 8.2 0 0 1-2.6 1A4.1 4.1 0 0 0 12 7.3 11.6 11.6 0 0 1 3.4 3.1a4.1 4.1 0 0 0 1.3 5.5c-.7 0-1.3-.2-1.9-.5v.1a4.1 4.1 0 0 0 3.3 4 4.2 4.2 0 0 1-1.9.1 4.1 4.1 0 0 0 3.8 2.8A8.3 8.3 0 0 1 2 18.6a11.7 11.7 0 0 0 6.3 1.8c7.5 0 11.7-6.3 11.7-11.7v-.5c.8-.6 1.5-1.3 2-2.2z" />
    </svg>
  )
}

function Logo({ small = false }: { small?: boolean }) {
  return (
    <a href="#" aria-label="House On The Clouds" className="relative inline-block shrink-0 leading-none text-[#111111]">
      <span
        className={`block font-serif font-bold tracking-[0.015em] ${small ? 'text-[44px]' : 'text-[46px] sm:text-[58px] lg:text-[68px]'}`}
        style={{ lineHeight: 0.92 }}
      >
        HOTC
      </span>
      <span
        aria-hidden="true"
        className="absolute left-1/2 top-[54%] -translate-x-1/2 -translate-y-1/2 whitespace-nowrap font-sans font-medium uppercase text-[#111111]"
        style={{ fontSize: small ? 5.5 : 7.5, letterSpacing: '0.42em', paddingLeft: '0.42em' }}
      >
        House On The Clouds
      </span>
    </a>
  )
}

const fadeUp = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] as const },
}

function SoulCinema({ reduced }: { reduced: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const sectionRef = useRef<HTMLElement>(null)

  // Play only while on screen.
  useEffect(() => {
    const video = videoRef.current
    const section = sectionRef.current
    if (!video || !section || reduced) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {})
        else video.pause()
      },
      { threshold: 0.15 },
    )
    io.observe(section)
    return () => io.disconnect()
  }, [reduced])

  return (
    <section
      ref={sectionRef}
      aria-label="Soul and cinema"
      className="soul-clip relative flex h-[78svh] items-center justify-center overflow-hidden bg-black md:h-[92svh]"
    >
      <video
        ref={videoRef}
        className="absolute inset-0 h-full w-full object-cover [filter:grayscale(1)_contrast(1.05)_brightness(0.85)]"
        src="assets/soul-cinema.mp4"
        poster="assets/soul-cinema-poster.webp"
        muted
        loop
        playsInline
        preload="metadata"
        autoPlay={!reduced}
        aria-hidden="true"
      />
      <div className="pointer-events-none absolute inset-0 bg-black/25" aria-hidden="true" />
      <motion.div
        {...fadeUp}
        className="relative z-10 px-6 text-center text-white md:px-10"
      >
        <h2 className="font-serif text-[34px] font-medium uppercase leading-none tracking-[0.06em] md:text-[72px]">
          Soul
          <span className="mx-[0.08em] align-baseline text-[0.62em] font-normal">+</span>
          Cinema
        </h2>
        <p className="mx-auto mt-7 max-w-[720px] font-serif text-[15px] leading-[1.9] md:mt-9 md:text-[17px]">
          No two weddings breathe alike, and neither do our films. For years
          this house has quietly raised the bar for how a celebration is
          told on screen. We have been welcomed into so many cultures,
          rituals and faraway places, trusted with stories that still
          overwhelm us, every single time.
        </p>
      </motion.div>
    </section>
  )
}

export default function App() {
  const [slide, setSlide] = useState(0)
  const [menuOpen, setMenuOpen] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const touchX = useRef<number | null>(null)
  const [reduced] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  const advance = useCallback((dir: number) => {
    setSlide((s) => (s + dir + SLIDES.length) % SLIDES.length)
  }, [])

  useEffect(() => {
    window.__slide = slide
  }, [slide])

  useEffect(() => {
    if (reduced) return
    const id = window.setInterval(() => advance(1), 6000)
    return () => window.clearInterval(id)
  }, [advance, reduced, slide])

  return (
    <main className="bg-[#F6EEE1] text-[#111111]">
      {/* ---------- HERO : pure slideshow, no copy ---------- */}
      <section
        aria-label="House On The Clouds"
        className="relative h-[100svh] w-full overflow-hidden bg-[#F6EEE1]"
        onTouchStart={(e) => {
          touchX.current = e.touches[0].clientX
        }}
        onTouchEnd={(e) => {
          if (touchX.current === null) return
          const dx = e.changedTouches[0].clientX - touchX.current
          if (Math.abs(dx) > 48) advance(dx < 0 ? 1 : -1)
          touchX.current = null
        }}
      >
        {SLIDES.map((s, i) => (
          <img
            key={s.src}
            src={s.src}
            alt={i === slide ? s.alt : ''}
            draggable={false}
            className="absolute inset-0 h-full w-full select-none object-cover transition-opacity duration-[1100ms] ease-in-out"
            style={{ opacity: i === slide ? 1 : 0, objectPosition: s.pos }}
          />
        ))}

        {/* tap zones (phone) */}
        <button
          aria-label="Previous photo"
          onClick={() => advance(-1)}
          className="absolute inset-y-0 left-0 z-10 w-[18%] cursor-default lg:hidden"
        />
        <button
          aria-label="Next photo"
          onClick={() => advance(1)}
          className="absolute inset-y-0 right-0 z-10 w-[18%] cursor-default lg:hidden"
        />

        {/* ---------- HEADER : transparent, scrolls away ---------- */}
        <header className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-5 pt-5 sm:px-[4.7vw] lg:pt-[30px]">
          <Logo />

          <div className="hidden items-center lg:flex" style={{ gap: 38 }}>
            <nav aria-label="Primary" className="flex items-center" style={{ gap: 38 }}>
              {NAV.map((item) => (
                <a
                  key={item}
                  href="#"
                  onClick={(e) => e.preventDefault()}
                  className="whitespace-nowrap font-serif text-[15.5px] font-bold text-[#111111] transition-colors duration-300 hover:text-[#8C7F57]"
                >
                  {item}
                </a>
              ))}
              <div
                className="relative"
                onMouseEnter={() => setMoreOpen(true)}
                onMouseLeave={() => setMoreOpen(false)}
              >
                <button
                  aria-expanded={moreOpen}
                  onClick={() => setMoreOpen((v) => !v)}
                  className="whitespace-nowrap font-serif text-[15.5px] font-bold text-[#111111] transition-colors duration-300 hover:text-[#8C7F57]"
                >
                  More
                </button>
                <AnimatePresence>
                  {moreOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.25 }}
                      className="absolute right-0 top-full flex flex-col items-end pt-3 text-right"
                    >
                      {MORE.map((item) => (
                        <a
                          key={item}
                          href="#"
                          onClick={(e) => e.preventDefault()}
                          className="whitespace-nowrap font-serif text-[15px] font-bold leading-[28px] text-[#111111] transition-colors duration-300 hover:text-[#8C7F57]"
                        >
                          {item}
                        </a>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </nav>

            <div className="flex items-center text-[#111111]" style={{ gap: 34 }}>
              <a href="#" aria-label="Instagram" onClick={(e) => e.preventDefault()} className="transition-colors duration-300 hover:text-[#8C7F57]">
                <InstagramIcon />
              </a>
              <a href="#" aria-label="Facebook" onClick={(e) => e.preventDefault()} className="transition-colors duration-300 hover:text-[#8C7F57]">
                <FacebookIcon />
              </a>
              <a href="#" aria-label="Twitter" onClick={(e) => e.preventDefault()} className="transition-colors duration-300 hover:text-[#8C7F57]">
                <TwitterIcon />
              </a>
            </div>

            <a
              href="#"
              onClick={(e) => e.preventDefault()}
              className="flex h-[40px] w-[85px] shrink-0 items-center justify-center rounded-[5px] bg-[#A99B6E] font-serif text-[11px] font-bold text-white transition-colors duration-300 hover:bg-[#8C7F57]"
            >
              Get In Touch
            </a>
          </div>

          {/* phone hamburger */}
          <button
            aria-label="Open menu"
            onClick={() => setMenuOpen(true)}
            className="z-30 flex flex-col items-end gap-[7px] p-2 lg:hidden"
          >
            <span className="block h-[2px] w-8 bg-[#111111]" />
            <span className="block h-[2px] w-8 bg-[#111111]" />
            <span className="block h-[2px] w-6 bg-[#111111]" />
          </button>
        </header>
      </section>

      {/* ---------- phone menu ---------- */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="fixed inset-0 z-50 flex flex-col bg-[#F6EEE1] px-6 py-6"
          >
            <div className="flex items-start justify-between">
              <Logo small />
              <button aria-label="Close menu" onClick={() => setMenuOpen(false)} className="p-2 font-serif text-[34px] leading-none text-[#111111]">
                ×
              </button>
            </div>
            <nav aria-label="Menu" className="mt-14 flex flex-col gap-2">
              {[...NAV, ...MORE].map((item, i) => (
                <motion.a
                  key={item}
                  href="#"
                  onClick={(e) => {
                    e.preventDefault()
                    setMenuOpen(false)
                  }}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.06 * i, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="font-serif text-[34px] font-bold leading-[1.35] text-[#111111]"
                >
                  {item}
                </motion.a>
              ))}
            </nav>
            <div className="mt-auto flex items-center justify-between">
              <div className="flex items-center gap-8 text-[#111111]">
                <InstagramIcon />
                <FacebookIcon />
                <TwitterIcon />
              </div>
              <a
                href="#"
                onClick={(e) => e.preventDefault()}
                className="flex h-[44px] w-[110px] items-center justify-center rounded-[5px] bg-[#A99B6E] font-serif text-[13px] font-bold text-white"
              >
                Get In Touch
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ---------- INTRO : cream, headline over offset portraits ---------- */}
      <section className="bg-[#F6EEE1] px-5 pb-20 pt-16 md:px-0 md:pb-[110px] md:pt-[120px]">
        <div className="relative mx-auto max-w-[1500px] md:h-[880px]">
          <motion.img
            {...fadeUp}
            src="assets/intro-left.webp"
            alt="Bride in red and gold, editorial portrait"
            draggable={false}
            className="relative z-0 block aspect-[3/4] w-[62%] select-none object-cover md:absolute md:left-[10%] md:top-0 md:w-[440px] xl:left-[13%]"
          />
          <motion.img
            {...fadeUp}
            transition={{ ...fadeUp.transition, delay: 0.12 }}
            src="assets/intro-right.webp"
            alt="Black and white close portrait of a couple"
            draggable={false}
            className="relative z-0 ml-auto -mt-14 block aspect-[3/4] w-[62%] select-none object-cover md:absolute md:right-[10%] md:top-[170px] md:mt-0 md:w-[440px] xl:right-[13%]"
          />
          <motion.h1
            {...fadeUp}
            transition={{ ...fadeUp.transition, delay: 0.08 }}
            className="absolute -inset-x-4 top-[27%] z-10 px-0 text-center font-serif text-[25px] font-medium leading-[1.18] text-[#111111] md:inset-x-0 md:top-[310px] md:px-6 md:text-[clamp(40px,2.8vw,56px)] md:leading-[1.15]"
          >
            We are House on the Clouds, a
            <br />
            team of Modern Photography <em className="font-medium italic">&amp;</em>
            <br />
            Filmmaking
          </motion.h1>
        </div>

        <motion.p
          {...fadeUp}
          className="mx-auto mt-14 max-w-[760px] px-2 text-center font-serif text-[16.5px] leading-[1.55] text-[#111111] md:mt-[70px] md:px-6 md:text-[17px]"
        >
          We chase the honest seconds. A held breath before the vows. Laughter that
          arrives uninvited. Our frames and films have carried Indian weddings to
          stages and screens far beyond home, and the work keeps setting the pace
          others follow. Your story deserves nothing less than that.
        </motion.p>
      </section>

      {/* ---------- MODERN APPROACH : Didone headline, B&W columns, press row ---------- */}
      <section
        aria-label="A modern approach to an age old tradition"
        className="relative bg-[#F6EEE1] px-5 pb-20 pt-16 md:px-[3.5vw] md:pb-[100px] md:pt-[90px]"
      >
        <motion.h2
          {...fadeUp}
          className="relative z-10 text-center font-serif font-medium uppercase leading-[0.98] tracking-[0.01em] text-[#111111] text-[clamp(26px,7.8vw,34px)] md:text-[clamp(40px,5.2vw,84px)]"
        >
          <span className="block">A Modern Approach</span>
          <span className="block">
            <em className="relative z-10 mr-[-0.32em] inline-block translate-y-[0.1em] align-baseline font-medium lowercase italic tracking-normal text-[0.6em]">
              to an
            </em>{' '}
            Age Old Tradition
          </span>
        </motion.h2>

        <div className="mt-10 grid grid-cols-1 gap-10 md:mt-0 md:grid-cols-[27%_36.5%_30%] md:gap-[3.25%]">
          <motion.img
            {...fadeUp}
            src="assets/approach-left.webp"
            alt="Black and white portrait of a bride, henna hand near her face"
            draggable={false}
            className="block aspect-[3/4] w-full select-none object-cover md:mt-[54px]"
          />
          <motion.div {...fadeUp} className="md:mt-[54px]">
            <p className="font-serif text-[17px] font-medium leading-[1.9] text-[#111111] md:text-[17.5px]">
              Regarded as a benchmark for modern wedding photography and
              filmmaking, this house has quietly reshaped how India celebrates
              love, season after season. For nearly a decade, its photographs
              and films have stayed timeless, living on in the memories of
              thousands of families, long after the music fades.
            </p>
            <p className="mt-7 font-serif text-[17px] font-medium leading-[1.9] text-[#111111] md:text-[17.5px]">
              Honoured as wedding filmmaker of the year, four years running,
              alongside a shelf of other awards, it remains the only wedding
              film company of its kind listed on IMDb for its celebrated work.
            </p>
          </motion.div>
          <motion.img
            {...fadeUp}
            transition={{ ...fadeUp.transition, delay: 0.1 }}
            src="assets/approach-right.webp"
            alt="Black and white photograph of a bride in a long veil on a villa terrace above a lake"
            draggable={false}
            className="relative z-0 block aspect-[7/5] w-full select-none object-cover md:-mt-[64px]"
          />
        </div>

        {/* Press mastheads, recreated as type */}
        <motion.div
          {...fadeUp}
          aria-label="As featured in"
          className="mt-14 flex flex-wrap items-center justify-center gap-x-7 gap-y-5 text-[#6f6f6f] md:ml-[30.5%] md:-mt-[52px] md:justify-start"
        >
          <span className="font-serif text-[36px] font-bold leading-none tracking-[0.08em] md:text-[42px]">
            VOGUE
          </span>
          <span
            className="inline-block origin-left font-sans text-[30px] font-semibold uppercase leading-none tracking-[-0.02em] md:text-[35px]"
            style={{ transform: 'scaleX(0.78)', marginRight: "-1.5em" }}
          >
            Cosmopolitan
          </span>
          <span className="bg-[#6f6f6f] px-2 py-1 font-sans text-[26px] font-semibold uppercase leading-none text-[#F6EEE1] md:text-[30px]">
            Hello!
          </span>
          <span className="relative pb-2 font-serif text-[38px] font-medium uppercase leading-none tracking-[0.04em] md:text-[44px]">
            Brides
            <span className="absolute -bottom-0.5 right-0.5 text-[9px] font-medium uppercase tracking-[0.32em]">
              Today
            </span>
          </span>
          <span className="bg-[#6f6f6f] px-2 py-1 font-sans text-[14px] font-semibold uppercase leading-[1.08] text-[#F6EEE1] md:text-[16px]">
            Travel+
            <br />
            Leisure
          </span>
        </motion.div>
      </section>

      {/* ---------- GRID STRIP ---------- */}
      <section aria-label="Selected frames" className="bg-[#F6EEE1]">
        <div className="grid grid-cols-2 gap-[4px] bg-[#F6EEE1] md:grid-cols-5">
          {[
            { src: 'assets/hero-red.webp', pos: '34% 15%', gray: false },
            { src: 'assets/hero-bw1.webp', pos: '30% 30%', gray: false },
            { src: 'assets/hero-ivory.webp', pos: '65% 25%', gray: false },
            { src: 'assets/hero-colour2.webp', pos: '32% 30%', gray: false },
            { src: 'assets/hero-bw2.webp', pos: '55% 20%', gray: false },
            { src: 'assets/intro-right.webp', pos: '50% 25%', gray: false },
            { src: 'assets/hero-ivory.webp', pos: '25% 30%', gray: true },
            null,
            { src: 'assets/hero-red.webp', pos: '30% 60%', gray: true },
            { src: 'assets/hero-colour2.webp', pos: '70% 40%', gray: false },
          ].map((tile, i) =>
            tile === null ? (
              <div
                key={i}
                className="flex aspect-[3/4] items-center justify-center bg-white px-6 text-center"
              >
                <p className="font-serif text-[22px] font-bold leading-[1.3] text-[#111111] md:text-[24px]">
                  Love,
                  <br />
                  framed
                  <br />
                  honestly.
                </p>
              </div>
            ) : (
              <div key={i} className="aspect-[3/4] overflow-hidden">
                <img
                  src={tile.src}
                  alt=""
                  draggable={false}
                  className={`h-full w-full select-none object-cover ${tile.gray ? 'grayscale' : ''}`}
                  style={{ objectPosition: tile.pos }}
                />
              </div>
            ),
          )}
        </div>
      </section>

      {/* ---------- SOUL + CINEMA ---------- */}
      <SoulCinema reduced={reduced} />

      <p className="bg-[#F6EEE1] py-10 text-center font-sans text-[10px] uppercase tracking-[0.3em] text-[#111111]/45">
        Experiment 012 — KRYAN
      </p>
    </main>
  )
}
