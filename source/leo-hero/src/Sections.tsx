import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'

const WA = '918088698383'
export const wa = (msg: string) =>
  `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`

const programs = [
  { name: 'Body Building', img: 'assets/pose.webp', line: 'Build real muscle.' },
  { name: 'CrossFit', img: 'assets/crossfit.webp', line: 'Strength. Speed. Stamina.' },
  { name: 'Fat Loss', img: 'assets/cardio.webp', line: 'Lose fat. Keep muscle.' },
  { name: 'Weight Gain', img: 'assets/weights.webp', line: 'Eat right. Train heavy.' },
  { name: 'Yoga', img: 'assets/floor-new.webp', line: 'Flexibility. Calm. Control.' },
  { name: 'Zumba', img: 'assets/floor1.webp', line: 'Dance. Sweat. Smile.' },
  { name: 'Aerobics', img: 'assets/interior.webp', line: 'Heart strong. Body light.' },
  { name: 'Dance Fitness', img: 'assets/reception.webp', line: 'Move to the beat.' },
  { name: 'Fitness for Kids', img: 'assets/board.webp', line: 'Strong habits. Early start.' },
]

const reviews = [
  { n: 'Yogesh Gowda', t: 'Best gym in Hassan and also have best trainer... I had great experience in Leo fitness gym' },
  { n: 'Likitha Harsha', t: 'Good environment and very helpful trainers. Especially for women.' },
  { n: 'Rithik Gowda', t: 'Amazing Gym with great equipment and motivating trainers! The environment is very positive and clean.' },
  { n: 'Meghana Priya', t: 'Best gym for women in Hassan. They provide good workout sessions and trainer are knowledgeable.' },
  { n: 'Srujan', t: 'This gym is exceptional! The equipment is top-notch, and the atmosphere is incredibly motivating.' },
  { n: 'Prathiksha K P', t: 'Best gym ever with excellent equipments and a well educated trainer.' },
]

const gallery = [
  'interior', 'crossfit', 'reception', 'cardio',
  'floor-new', 'weights', 'reception2', 'floor1',
  'member', 'poster',
]

function Eyebrow({ children }: { children: string }) {
  return (
    <p className="font-mono text-[11px] tracking-[0.45em] text-[#f5c542]">
      +++ {children}
    </p>
  )
}

function Stars({ size = 14 }: { size?: number }) {
  return (
    <span className="flex gap-0.5 text-[#f5c542]" aria-label="5 star rating">
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.7L5.8 21l1.6-7L2 9.2l7.1-.6z" />
        </svg>
      ))}
    </span>
  )
}

const rise = {
  initial: { opacity: 0, y: 36 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-40px' },
}

export default function Sections() {
  const [form, setForm] = useState({
    name: '',
    phone: '',
    goal: 'Fat Loss',
    branch: 'Ring Road Circle',
  })
  const [showFloat, setShowFloat] = useState(false)
  useEffect(() => {
    const onScroll = () => setShowFloat(window.scrollY > window.innerHeight * 0.65)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const msg = `Hi Leo Fitness Gym, I am ${form.name || 'interested in joining'}. Goal: ${form.goal}. Branch: ${form.branch}. My number: ${form.phone}. Please share membership details.`
    window.open(wa(msg), '_blank')
  }
  const inputCls =
    'w-full border border-white/15 bg-black/60 px-4 py-3.5 text-white placeholder:text-white/40 outline-none focus:border-[#d4a017]'

  return (
    <div className="bg-[#070503] text-[#f7f2e7]">
      {/* Stats band */}
      <section aria-label="Leo Fitness highlights" className="border-y border-[#d4a017]/40">
        <div className="grid grid-cols-2 divide-x divide-white/10 md:grid-cols-4">
          {[
            ['5.0', 'GOOGLE RATING'],
            ['42', 'GOOGLE REVIEWS'],
            ['2', 'BRANCHES IN HASSAN'],
            ['9', 'PROGRAMS'],
          ].map(([n, l]) => (
            <div key={l} className="px-4 py-7 text-center md:py-9">
              <p className="font-display text-4xl font-extrabold text-[#f5c542] md:text-5xl">{n}</p>
              <p className="mt-1 font-mono text-[10px] tracking-[0.3em] text-white/60">{l}</p>
            </div>
          ))}
        </div>
        <div className="overflow-hidden bg-[#d4a017] py-2.5 text-black">
          <div className="marquee-track flex w-max font-display text-base font-bold tracking-wide">
            {[0, 1].map((k) => (
              <span key={k} className="flex shrink-0">
                {Array(6).fill('STRONGER • FITTER • HEALTHIER • ').map((s, i) => (
                  <span key={i} className="whitespace-nowrap">{s}</span>
                ))}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Programs */}
      <section id="programs" className="mx-auto max-w-[1500px] scroll-mt-6 px-4 py-16 md:px-10 md:py-24">
        <Eyebrow>TRAIN YOUR WAY</Eyebrow>
        <h2 className="mt-3 font-display text-4xl font-extrabold uppercase leading-[1.05] md:text-6xl">
          9 ways to <span className="gold-text">get fit.</span>
        </h2>
        <p className="mt-3 max-w-md text-white/70">One gym. Every goal. Pick yours.</p>
        <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5">
          {programs.map((p, i) => (
            <motion.a
              key={p.name}
              href={wa(`Hi Leo Fitness Gym, I am interested in ${p.name}. Please share details.`)}
              target="_blank"
              rel="noreferrer"
              {...rise}
              transition={{ duration: 0.6, delay: (i % 3) * 0.08 }}
              className={`group relative overflow-hidden ${
                i === 0
                  ? 'col-span-2 row-span-2 min-h-[340px] md:min-h-[540px]'
                  : 'min-h-[200px] md:min-h-[260px]'
              }`}
            >
              <img
                src={p.img}
                alt={`${p.name} at Leo Fitness Gym Hassan`}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/92 via-black/20 to-transparent" />
              <span className="absolute right-3 top-3 font-mono text-[9px] tracking-[0.25em] text-white/60">
                LF_00{i + 1}
              </span>
              <div className="absolute bottom-0 p-4 md:p-5">
                <h3 className="font-display text-lg font-bold uppercase tracking-wide md:text-2xl">
                  {p.name}
                </h3>
                <p className="mt-0.5 text-sm text-[#f5c542]">{p.line}</p>
              </div>
              <span className="absolute bottom-0 left-0 h-[3px] w-0 bg-[#d4a017] transition-all duration-500 group-hover:w-full" />
            </motion.a>
          ))}
        </div>
      </section>

      {/* Coach */}
      <section id="coach" className="scroll-mt-6 border-y border-white/10 bg-[#0d0903]">
        <div className="mx-auto grid max-w-[1500px] items-center gap-10 px-4 py-16 md:grid-cols-2 md:px-10 md:py-24">
          <motion.div {...rise} transition={{ duration: 0.7 }} className="relative">
            <img
              src="assets/stage.webp"
              alt="Manoj Gowdru and Leo Fitness on the bodybuilding stage"
              loading="lazy"
              className="w-full object-cover"
            />
            <img
              src="assets/award.webp"
              alt="Leo Fitness award moment"
              loading="lazy"
              className="absolute -bottom-6 right-3 hidden w-52 border-4 border-[#0d0903] object-cover md:block"
            />
            <span className="absolute left-3 top-3 bg-black/70 px-2.5 py-1 font-mono text-[9px] tracking-[0.25em] text-[#f5c542]">
              LF_COACH
            </span>
          </motion.div>
          <motion.div {...rise} transition={{ duration: 0.7, delay: 0.1 }}>
            <Eyebrow>TRAIN WITH A CHAMPION</Eyebrow>
            <h2 className="mt-3 font-display text-4xl font-extrabold uppercase leading-[1.02] md:text-6xl">
              Manoj
              <br />
              <span className="gold-text">Gowdru</span>
            </h2>
            <p className="mt-4 leading-relaxed text-white/75">
              Certified trainer. Diet guidance.
              <br />
              He has done it on stage.
              <br />
              Now he coaches you.
            </p>
            <div className="mt-7 space-y-3">
              {[
                ['Mr Classic 2019', 'Medallist'],
                ['World Championship, Thailand 2024', 'UWSFF medallist'],
                ['Certified trainers + dietitians', 'On the floor, every day'],
              ].map(([a, b]) => (
                <div
                  key={a}
                  className="flex items-center gap-3 border border-white/10 bg-black/40 px-4 py-3.5"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#f5c542" strokeWidth="1.8" className="shrink-0">
                    <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4" />
                  </svg>
                  <div>
                    <p className="font-semibold">{a}</p>
                    <p className="text-sm text-white/55">{b}</p>
                  </div>
                </div>
              ))}
            </div>
            <a
              href={wa('Hi Leo Fitness Gym, I want to train with Coach Manoj. Please share details.')}
              target="_blank"
              rel="noreferrer"
              className="hud-button mt-8 inline-flex items-stretch overflow-hidden bg-[#d4a017] text-black"
            >
              <span className="px-6 py-3.5 font-mono text-[12px] font-bold tracking-[0.3em]">
                TRAIN WITH MANOJ
              </span>
              <span className="flex items-center bg-black px-4 font-mono text-[13px] font-bold text-[#f5c542]">
                &gt;&gt;&gt;
              </span>
            </a>
          </motion.div>
        </div>
      </section>

      {/* Gallery */}
      <section id="gallery" className="mx-auto max-w-[1500px] scroll-mt-6 px-4 py-16 md:px-10 md:py-24">
        <Eyebrow>THE DEN</Eyebrow>
        <h2 className="mt-3 font-display text-4xl font-extrabold uppercase leading-[1.05] md:text-6xl">
          Inside <span className="gold-text">the den.</span>
        </h2>
        <div className="mt-10 columns-2 gap-3 md:columns-3 md:gap-4 [&>figure]:mb-3 md:[&>figure]:mb-4">
          {gallery.map((n, i) => (
            <motion.figure
              key={n}
              {...rise}
              transition={{ duration: 0.6, delay: (i % 3) * 0.06 }}
              className="group relative break-inside-avoid overflow-hidden"
            >
              <img
                src={`assets/${n}.webp`}
                alt="Inside Leo Fitness Gym, Hassan"
                loading="lazy"
                className="w-full object-cover transition duration-700 group-hover:scale-108"
              />
              <span className="absolute bottom-2.5 left-2.5 bg-black/60 px-2 py-0.5 font-mono text-[9px] tracking-[0.25em] text-white/70 opacity-0 transition group-hover:opacity-100">
                LF_{String(i + 1).padStart(3, '0')}
              </span>
            </motion.figure>
          ))}
        </div>
      </section>

      {/* Reviews */}
      <section id="reviews" className="scroll-mt-6 border-y border-white/10 bg-[#0d0903] py-16 md:py-24">
        <div className="mx-auto max-w-[1500px] px-4 md:px-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <Eyebrow>WORD OF MOUTH</Eyebrow>
              <h2 className="mt-3 font-display text-4xl font-extrabold uppercase leading-[1.05] md:text-6xl">
                Hassan rates it <span className="gold-text">5.0</span>
              </h2>
            </div>
            <p className="flex items-center gap-2.5 font-semibold">
              <Stars size={17} /> 42 Google reviews
            </p>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {reviews.map((r, i) => (
              <motion.figure
                key={r.n}
                {...rise}
                transition={{ duration: 0.6, delay: (i % 3) * 0.08 }}
                className="border border-white/10 bg-black/50 p-5 transition hover:border-[#d4a017]/60"
              >
                <Stars />
                <blockquote className="mt-3 leading-relaxed text-white/85">
                  “{r.t}”
                </blockquote>
                <figcaption className="mt-4 text-sm font-bold text-[#f5c542]">
                  {r.n}{' '}
                  <span className="font-medium text-white/45">· Google review</span>
                </figcaption>
              </motion.figure>
            ))}
          </div>
        </div>
      </section>

      {/* Visit + Join */}
      <section id="visit" className="mx-auto max-w-[1500px] scroll-mt-6 px-4 py-16 md:px-10 md:py-24">
        <Eyebrow>NO EXCUSES</Eyebrow>
        <h2 className="mt-3 font-display text-4xl font-extrabold uppercase leading-[1.05] md:text-6xl">
          Start <span className="gold-text">today.</span>
        </h2>
        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            {[
              {
                b: 'Branch 1 — Ring Road Circle',
                a: "Subbedar Ring Road Circle, Salagame Road, Opp. Domino's, Jaya Nagar, Hassan 573202",
                img: 'assets/reception.webp',
              },
              {
                b: 'Branch 2 — Hoskoppalu',
                a: 'K Hoskoppalu, H.N. Pura Road, Near Arya Mansion, Hassan 573201',
                img: 'assets/floor3.webp',
              },
            ].map((x) => (
              <motion.div
                key={x.b}
                {...rise}
                transition={{ duration: 0.6 }}
                className="group relative overflow-hidden"
              >
                <img
                  src={x.img}
                  alt={x.b}
                  loading="lazy"
                  className="h-48 w-full object-cover transition duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/35 to-transparent" />
                <div className="absolute bottom-0 p-5">
                  <h3 className="font-display text-lg font-bold uppercase tracking-wide md:text-xl">
                    {x.b}
                  </h3>
                  <p className="mt-1 max-w-md text-sm text-white/80">{x.a}</p>
                </div>
              </motion.div>
            ))}
            <div className="space-y-3 border border-white/10 bg-[#0d0903] p-5">
              <div className="flex flex-wrap gap-x-8 gap-y-2 font-semibold">
                <p>
                  <span className="font-mono text-[10px] tracking-[0.25em] text-[#f5c542]">MON–SAT&nbsp;&nbsp;</span>
                  5 AM – 10 PM
                </p>
                <p>
                  <span className="font-mono text-[10px] tracking-[0.25em] text-[#f5c542]">SUNDAY&nbsp;&nbsp;</span>
                  6 – 10 AM
                </p>
              </div>
              <div className="flex flex-wrap gap-x-8 gap-y-2">
                <a href="tel:+918088698383" className="font-bold text-[#f5c542]">
                  Call 080886 98383
                </a>
                <a
                  href="https://www.instagram.com/leo_fitnesshassan_8383"
                  target="_blank"
                  rel="noreferrer"
                  className="font-bold text-[#f5c542]"
                >
                  @leo_fitnesshassan_8383
                </a>
              </div>
            </div>
          </div>

          <motion.form
            id="join"
            onSubmit={submit}
            {...rise}
            transition={{ duration: 0.7 }}
            className="h-fit scroll-mt-6 border border-[#d4a017]/40 bg-[#0d0903] p-6 md:p-8"
          >
            <h3 className="font-display text-2xl font-bold uppercase tracking-wide md:text-3xl">
              Ask for <span className="gold-text">membership</span>
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-white/65">
              Fill this. It opens WhatsApp.
              <br />
              No spam. Direct reply.
            </p>
            <div className="mt-6 space-y-3">
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Your name"
                autoComplete="name"
                className={inputCls}
              />
              <input
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="Your WhatsApp number"
                inputMode="tel"
                autoComplete="tel"
                className={inputCls}
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={form.goal}
                  onChange={(e) => setForm({ ...form, goal: e.target.value })}
                  aria-label="Your goal"
                  className={inputCls}
                >
                  {programs.map((p) => (
                    <option key={p.name} className="bg-black">{p.name}</option>
                  ))}
                </select>
                <select
                  value={form.branch}
                  onChange={(e) => setForm({ ...form, branch: e.target.value })}
                  aria-label="Branch"
                  className={inputCls}
                >
                  <option className="bg-black">Ring Road Circle</option>
                  <option className="bg-black">Hoskoppalu</option>
                </select>
              </div>
              <button
                type="submit"
                className="hud-button flex w-full items-center justify-center gap-2 bg-[#25d366] py-4 font-display text-base font-bold uppercase tracking-wide text-black transition hover:brightness-110"
              >
                Send on WhatsApp &gt;&gt;&gt;
              </button>
              <a
                href="tel:+918088698383"
                className="block pt-1 text-center text-sm font-bold text-white/70"
              >
                Or call 080886 98383
              </a>
            </div>
          </motion.form>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 px-4 py-12 text-center">
        <img
          src="assets/lion.webp"
          alt="Leo Fitness Gym lion emblem"
          loading="lazy"
          className="mx-auto h-24 w-auto"
        />
        <p className="mt-4 font-display text-xl font-bold uppercase tracking-wide">
          Leo Fitness Gym
        </p>
        <p className="mt-1.5 font-mono text-[10px] tracking-[0.35em] text-white/55">
          STRONGER • FITTER • HEALTHIER
        </p>
        <p className="mt-3 text-sm text-white/50">
          Hassan, Karnataka · 080886 98383
        </p>
        <p className="mt-7 text-xs text-white/40">
          Crafted by{' '}
          <a
            href="https://my-portfolio-7na.pages.dev"
            target="_blank"
            rel="noreferrer"
            className="font-bold text-[#f5c542]"
          >
            KRYAN
          </a>
        </p>
      </footer>

      {/* Floating WhatsApp */}
      <a
        href={wa('Hi Leo Fitness Gym, I want to join. Please share membership details.')}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat with Leo Fitness Gym on WhatsApp"
        className={`fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25d366] text-black shadow-[0_8px_30px_rgba(37,211,102,0.45)] transition-all duration-500 hover:scale-105 ${showFloat ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-16 opacity-0'}`}
      >
        <svg width="27" height="27" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.4 1.8 2.2 1.2 1.1 2.3 1.5 2.6 1.6.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.1 1c.3.2.5.3.6.4 0 .1 0 .7-.2 1.2z" />
        </svg>
      </a>
    </div>
  )
}
