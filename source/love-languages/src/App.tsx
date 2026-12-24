import { useEffect, useRef } from 'react'

/* "I love you" in 60 languages — written by hand for this experiment. */
const WORDS: string[] = [
  'I love you', 'मैं तुमसे प्यार करता हूँ', 'আমি তোমাকে ভালোবাসি', 'मी तुझ्यावर प्रेम करतो',
  'நான் உன்னை காதலிக்கிறேன்', 'నేను నిన్ను ప్రేమిస్తున్నాను', 'میں تم سے محبت کرتا ہوں',
  'أحبك', '我爱你', '愛してる', '사랑해', 'Я тебя люблю', 'Te amo', 'Je t’aime',
  'Ich liebe dich', 'Ti amo', 'Eu te amo', 'Kocham cię', 'Miluji tě', 'Ľúbim ťa',
  'Aš tave myliu', 'Ég elska þig', 'Mahal kita', 'دوستت دارم', 'Seni seviyorum',
  'Ik hou van je', 'Jag älskar dig', 'Σ’ αγαπώ', 'אני אוהב אותך', 'ฉันรักคุณ',
  'Anh yêu em', 'Aku cinta kamu', 'Nakupenda', 'Te dua', 'Szeretlek', 'Te iubesc',
  'Volim te', 'Ljubim te', 'Obicham te', 'Volim te', 'Es mīlu tevi', 'Ma armastan sind',
  'Rakastan sinua', 'Jeg elsker deg', 'Jeg elsker dig', 'Ik hâld fan dy', 'Tá grá agam duit',
  'Tha gaol agam ort', 'Rwy’n dy garu di', 'Maite zaitut', 'Estimo', 'T’estimo',
  'Aloha wau iā ʻoe', 'Ua here vau ia oe', 'Kei te aroha ahau ki a koe', 'Ngiyakuthanda',
  'Ndinokuda', 'Mo nifẹ rẹ', 'A hụrụ m gị n’anya', 'Ina son ka', 'እወድሻለሁ',
]

const LOOP_MS = 14500
const FACE = { x: 0.48, y: 0.42 } // focal point inside the portrait

type Ramp = [number, [number, number, number]][]
const GOLD_RAMP: Ramp = [
  [0, [26, 13, 6]],
  [0.25, [107, 58, 20]],
  [0.5, [217, 154, 68]],
  [0.75, [245, 200, 118]],
  [1, [255, 243, 214]],
]

function rampColor(t: number): [number, number, number] {
  const x = Math.min(1, Math.max(0, t))
  for (let i = 1; i < GOLD_RAMP.length; i++) {
    if (x <= GOLD_RAMP[i][0]) {
      const [p0, c0] = GOLD_RAMP[i - 1]
      const [p1, c1] = GOLD_RAMP[i]
      const f = (x - p0) / (p1 - p0)
      return [
        Math.round(c0[0] + (c1[0] - c0[0]) * f),
        Math.round(c0[1] + (c1[1] - c0[1]) * f),
        Math.round(c0[2] + (c1[2] - c0[2]) * f),
      ]
    }
  }
  return GOLD_RAMP[GOLD_RAMP.length - 1][1]
}

const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)
const clamp01 = (t: number) => Math.min(1, Math.max(0, t))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const startRef = useRef(performance.now())
  const accumRef = useRef<HTMLCanvasElement | null>(null)
  const spawnedRef = useRef(0)

  useEffect(() => {
    const canvas = canvasRef.current!
    const ctx = canvas.getContext('2d')!
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    let portraitCanvas: HTMLCanvasElement | null = null
    let bigSprite: HTMLCanvasElement | null = null
    let disposed = false

    let lastW = 0
    let lastH = 0
    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      const w = Math.floor(window.innerWidth * dpr)
      const h = Math.floor(window.innerHeight * dpr)
      if (w === lastW && h === lastH) return
      const first = lastW === 0
      lastW = w
      lastH = h
      canvas.width = w
      canvas.height = h
      canvas.style.width = window.innerWidth + 'px'
      canvas.style.height = window.innerHeight + 'px'
      const acc = document.createElement('canvas')
      acc.width = canvas.width
      acc.height = canvas.height
      accumRef.current = acc
      spawnedRef.current = 0
      if (first) startRef.current = performance.now()
    }
    resize()
    window.addEventListener('resize', resize)

    // Pre-render the typographic portrait: thousands of tiny gold words,
    // each coloured by the photograph pixel beneath it. The photo itself
    // is never displayed — only sampled.
    const buildPortrait = async () => {
      const img = new Image()
      img.src = 'assets/portrait.webp'
      await img.decode()
      await document.fonts.load('700 40px "Playfair Display"')
      const COLS = 128
      const ROWS = 176
      const W = 1440
      const H = 1980
      const sample = document.createElement('canvas')
      sample.width = COLS
      sample.height = ROWS
      const sctx = sample.getContext('2d', { willReadFrequently: true })!
      sctx.drawImage(img, 0, 0, COLS, ROWS)
      const px = sctx.getImageData(0, 0, COLS, ROWS).data

      const pc = document.createElement('canvas')
      pc.width = W
      pc.height = H
      const p = pc.getContext('2d')!
      p.fillStyle = '#120905'
      p.fillRect(0, 0, W, H)
      const cellW = W / COLS
      const cellH = H / ROWS
      p.textBaseline = 'middle'
      let seed = 42
      const rand = () => {
        seed = (seed * 16807) % 2147483647
        return (seed - 1) / 2147483646
      }
      for (let row = 0; row < ROWS; row++) {
        for (let col = 0; col < COLS; col++) {
          const i = (row * COLS + col) * 4
          const r = px[i]
          const g = px[i + 1]
          const b = px[i + 2]
          const raw = (0.299 * r + 0.587 * g + 0.114 * b) / 255
          const lum = Math.pow(clamp01(raw * 1.55), 0.95)
          let [cr, cg, cb] = rampColor(lum)
          // Keep the rose tint where the photo is pink (lips, cheeks).
          if (r > 110 && r > g * 1.32 && g > b) {
            cr = Math.round(lerp(cr, 232, 0.42))
            cg = Math.round(lerp(cg, 138, 0.42))
            cb = Math.round(lerp(cb, 122, 0.42))
          }
          const alpha = (0.3 + 0.7 * lum) * (0.88 + rand() * 0.12)
          p.fillStyle = `rgba(${cr},${cg},${cb},${alpha.toFixed(3)})`
          const size = 11.5 + rand() * 2
          p.font = `700 ${size}px "Playfair Display", Georgia, serif`
          const word = WORDS[(row * 7 + col * 13 + ((rand() * 5) | 0)) % WORDS.length]
          p.fillText(word, col * cellW - 1, row * cellH + cellH / 2, cellW * 1.9)
        }
      }
      portraitCanvas = pc
    }
    buildPortrait()

    const spawnWords = (count: number, sizeFrom: number, sizeTo: number, spread: number) => {
      const acc = accumRef.current
      if (!acc) return
      const a = acc.getContext('2d')!
      const W = acc.width
      const H = acc.height
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      a.textBaseline = 'middle'
      for (let i = 0; i < count; i++) {
        const f = spawnedRef.current / 3400
        const size = lerp(sizeFrom, sizeTo, clamp01(f)) * dpr * (0.8 + Math.random() * 0.45)
        const cx = W / 2 + (Math.random() - 0.5) * W * spread
        const cy = H / 2 + (Math.random() - 0.5) * H * spread
        const [cr, cg, cb] = rampColor(0.45 + Math.random() * 0.5)
        a.font = `700 ${size}px "Playfair Display", Georgia, serif`
        a.fillStyle = `rgba(${cr},${cg},${cb},${0.75 + Math.random() * 0.25})`
        const word = WORDS[(Math.random() * WORDS.length) | 0]
        a.fillText(word, cx, cy)
        spawnedRef.current++
      }
    }

    const drawPortrait = (scale: number, alpha: number) => {
      if (!portraitCanvas) return null
      const W = canvas.width
      const H = canvas.height
      const pa = portraitCanvas.width / portraitCanvas.height
      // Cover-fit base rect, then camera scale about the face.
      let dw = W
      let dh = W / pa
      if (dh < H) {
        dh = H
        dw = H * pa
      }
      dw *= scale
      dh *= scale
      const fx = W / 2
      const fy = H * 0.46
      const dx = fx - FACE.x * dw
      const dy = fy - FACE.y * dh
      ctx.save()
      ctx.globalAlpha = alpha
      ctx.drawImage(portraitCanvas, dx, dy, dw, dh)
      ctx.restore()
      return { dx, dy, dw, dh }
    }

    // Touch lens: wherever the pointer rests, that area magnifies so the
    // tiny "I love you" words there become readable, ringed in gold.
    const pointer = { x: 0, y: 0, down: false, seen: false }
    let lensAlpha = 0
    const drawLens = (tr: { dx: number; dy: number; dw: number; dh: number } | null, dt: number) => {
      const target = pointer.seen && tr ? 1 : 0
      lensAlpha += (target - lensAlpha) * Math.min(1, dt * 9)
      if (!tr || !portraitCanvas || lensAlpha < 0.02) return
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      const R = (window.innerWidth < 640 ? 104 : 138) * dpr
      const zoom = 3.8
      const px = pointer.x
      const py = pointer.y
      // Pointer position in portrait-canvas pixels.
      const u = ((px - tr.dx) / tr.dw) * portraitCanvas.width
      const v = ((py - tr.dy) / tr.dh) * portraitCanvas.height
      const sw = ((2 * R) / zoom / tr.dw) * portraitCanvas.width
      const sh = ((2 * R) / zoom / tr.dh) * portraitCanvas.height
      ctx.save()
      ctx.globalAlpha = lensAlpha
      ctx.beginPath()
      ctx.arc(px, py, R, 0, Math.PI * 2)
      ctx.clip()
      ctx.filter = 'brightness(1.18) saturate(1.1)'
      ctx.drawImage(portraitCanvas, u - sw / 2, v - sh / 2, sw, sh, px - R, py - R, 2 * R, 2 * R)
      ctx.filter = 'none'
      // Warm glow wash inside the lens.
      const wash = ctx.createRadialGradient(px, py, R * 0.2, px, py, R)
      wash.addColorStop(0, 'rgba(255,190,100,0.10)')
      wash.addColorStop(1, 'rgba(255,150,60,0.02)')
      ctx.fillStyle = wash
      ctx.fillRect(px - R, py - R, 2 * R, 2 * R)
      ctx.restore()
      // Gold ring + soft outer glow.
      ctx.save()
      ctx.globalAlpha = lensAlpha
      ctx.beginPath()
      ctx.arc(px, py, R, 0, Math.PI * 2)
      ctx.strokeStyle = 'rgba(255,205,130,0.9)'
      ctx.lineWidth = 1.6 * dpr
      ctx.shadowColor = 'rgba(255,170,70,0.85)'
      ctx.shadowBlur = 26 * dpr
      ctx.stroke()
      ctx.restore()
    }

    let lastNow = performance.now()
    const frame = (now: number) => {
      if (disposed) return
      raf = requestAnimationFrame(frame)
      const dt = Math.min(0.05, (now - lastNow) / 1000)
      lastNow = now
      const W = canvas.width
      const H = canvas.height
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      let t = ((now - startRef.current) % LOOP_MS) / 1000
      // While touching the revealed portrait, hold the moment still so
      // the lens can explore without the loop fading away.
      if (pointer.down && t >= 6.6 && t < 13.6) {
        startRef.current += dt * 1000
        t = ((now - startRef.current) % LOOP_MS) / 1000
      }
      ;(window as unknown as { __t: number }).__t = t
      if (reduced) t = 12 // hold on the revealed portrait

      // Warm dark background with a soft centre glow.
      ctx.fillStyle = '#0d0705'
      ctx.fillRect(0, 0, W, H)
      const glow = ctx.createRadialGradient(W / 2, H * 0.46, 0, W / 2, H * 0.46, Math.max(W, H) * 0.62)
      glow.addColorStop(0, 'rgba(120,64,20,0.34)')
      glow.addColorStop(1, 'rgba(13,7,5,0)')
      ctx.fillStyle = glow
      ctx.fillRect(0, 0, W, H)

      // Phase 1+2 — words spawn and flood (accumulating canvas).
      if (!reduced && t < 7.2) {
        if (t > 0.7 && t < 4.6) {
          const rate = 150 + (t - 0.7) * 240
          spawnWords(Math.round(rate * dt), 40, 15, 0.5 + (t - 0.7) * 0.17)
        } else if (t >= 4.6 && t < 7.2) {
          spawnWords(Math.round(950 * dt), 15, 10.5, 1.15)
        }
      }
      const accumAlpha = t < 7 ? 1 : clamp01(1 - (t - 7) / 1.6)
      if (accumRef.current && accumAlpha > 0) {
        ctx.save()
        ctx.globalAlpha = accumAlpha
        ctx.drawImage(accumRef.current, 0, 0)
        ctx.restore()
      }

      // Phase 3+ — camera pull-out reveals the portrait, hold, fade, loop.
      let portraitTr: { dx: number; dy: number; dw: number; dh: number } | null = null
      if (t >= 6.6) {
        const reveal = easeInOut(clamp01((t - 6.6) / 3.6))
        let scale = lerp(2.7, 1.0, reveal)
        if (t > 10.2) scale = lerp(1.0, 1.045, clamp01((t - 10.2) / 3.4)) // slow push-in while holding
        const alpha = clamp01((t - 6.6) / 1.6)
        portraitTr = drawPortrait(scale, alpha)
      }

      // The big glowing words that start it all (pre-rendered sprite).
      const bigAlpha = t < 0.7 ? clamp01(t / 0.7) : clamp01(1 - (t - 3.4) / 1.8)
      if (bigAlpha > 0) {
        if (!bigSprite || bigSprite.width !== W) {
          bigSprite = document.createElement('canvas')
          bigSprite.width = W
          bigSprite.height = H
          const b = bigSprite.getContext('2d')!
          b.textAlign = 'center'
          b.textBaseline = 'middle'
          const size = Math.min(W * 0.11, 120 * dpr)
          b.font = `700 ${size}px "Playfair Display", Georgia, serif`
          b.shadowColor = 'rgba(255,170,70,0.95)'
          b.shadowBlur = 42 * dpr
          b.fillStyle = '#ffe9c4'
          b.fillText('I love you', W / 2, H * 0.46)
          b.shadowBlur = 0
          b.fillStyle = 'rgba(255,246,230,0.95)'
          b.fillText('I love you', W / 2, H * 0.46)
        }
        ctx.save()
        ctx.globalAlpha = bigAlpha
        ctx.drawImage(bigSprite, 0, 0)
        ctx.restore()
      }

      // Touch lens over the revealed portrait.
      drawLens(portraitTr, dt)

      // Loop fade.
      if (!reduced && t > 13.6) {
        ctx.fillStyle = `rgba(13,7,5,${clamp01((t - 13.6) / 0.9)})`
        ctx.fillRect(0, 0, W, H)
        if (t > 14.45) {
          const acc = accumRef.current
          if (acc) acc.getContext('2d')!.clearRect(0, 0, acc.width, acc.height)
          spawnedRef.current = 0
        }
      }
    }
    raf = requestAnimationFrame(frame)

    const setPointer = (e: PointerEvent) => {
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      pointer.x = e.clientX * dpr
      pointer.y = e.clientY * dpr
      pointer.seen = true
    }
    const onDown = (e: PointerEvent) => {
      setPointer(e)
      pointer.down = true
    }
    const onMove = (e: PointerEvent) => setPointer(e)
    const onUp = () => {
      pointer.down = false
    }
    const onLeave = () => {
      pointer.seen = false
      pointer.down = false
    }
    canvas.addEventListener('pointerdown', onDown)
    canvas.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    canvas.addEventListener('pointerleave', onLeave)

    return () => {
      disposed = true
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      canvas.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return <canvas ref={canvasRef} className="fixed inset-0 cursor-pointer" style={{ touchAction: 'none' }} />
}
