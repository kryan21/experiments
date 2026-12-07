/* Red smoke for the reviews board — procedural 2D canvas, no assets.
   Soft billowing puffs (clusters of low-alpha radial blobs, additive glow)
   spawn at random spots around the centre void, drift slowly, grow, and fade.
   Modelled on the reference board, where red smoke billows behind the title,
   sometimes on the left, sometimes on the right. */

/* Each blob orbits the puff centre slowly, so the cloud curls and stretches
   like real smoke instead of sitting as a round glow. */
type Blob = {
  ang: number
  dist: number
  angVel: number
  r: number
  a: number
  hue: number
}
type Puff = {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  size: number
  blobs: Blob[]
  seed: number
}

export function startSmoke(canvas: HTMLCanvasElement): () => void {
  const ctx = canvas.getContext('2d')
  if (!ctx) return () => {}
  let raf = 0
  let running = true
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  let W = 0
  let H = 0

  const resize = () => {
    const rect = canvas.getBoundingClientRect()
    W = rect.width
    H = rect.height
    canvas.width = Math.max(1, Math.round(W * dpr))
    canvas.height = Math.max(1, Math.round(H * dpr))
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }
  resize()
  window.addEventListener('resize', resize)

  const puffs: Puff[] = []
  const rand = (a: number, b: number) => a + Math.random() * (b - a)

  const spawn = () => {
    // Keep the smoke in the centre void (between the strips), like the reference.
    const desktop = W >= 768
    const mx = desktop ? 240 : 0
    const my = desktop ? 170 : 140
    const cx = rand(mx + 60, Math.max(mx + 61, W - mx - 60))
    const cy = rand(my + 60, Math.max(my + 61, H - my - 60))
    const size = rand(100, 220)
    const blobs: Blob[] = []
    const n = 6 + Math.floor(Math.random() * 4)
    for (let i = 0; i < n; i++) {
      blobs.push({
        ang: rand(0, Math.PI * 2),
        dist: rand(size * 0.05, size * 0.38),
        angVel: rand(-0.25, 0.25),
        r: rand(size * 0.18, size * 0.42),
        a: rand(0.1, 0.26),
        hue: rand(0, 1),
      })
    }
    puffs.push({
      x: cx,
      y: cy,
      vx: rand(-9, 9),
      vy: rand(-6, 6),
      life: 0,
      maxLife: rand(9, 15),
      size,
      blobs,
      seed: rand(0, Math.PI * 2),
    })
  }

  let last = performance.now()
  let spawnIn = 0.4
  const tick = (now: number) => {
    if (!running) return
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    ctx.clearRect(0, 0, W, H)
    spawnIn -= dt
    if (spawnIn <= 0 && puffs.length < 10) {
      spawn()
      spawnIn = rand(0.7, 1.4)
    }
    ctx.globalCompositeOperation = 'lighter'
    for (let i = puffs.length - 1; i >= 0; i--) {
      const p = puffs[i]
      p.life += dt
      if (p.life >= p.maxLife) {
        puffs.splice(i, 1)
        continue
      }
      const t = p.life / p.maxLife
      const fade = t < 0.25 ? t / 0.25 : t > 0.6 ? 1 - (t - 0.6) / 0.4 : 1
      // Slow wander — drifting smoke, never a straight line.
      p.x += (p.vx + Math.sin(now / 2600 + p.seed) * 4) * dt
      p.y += (p.vy + Math.cos(now / 3100 + p.seed) * 3) * dt
      const grow = 1 + t * 0.9
      for (const b of p.blobs) {
        b.ang += b.angVel * dt
        const r = b.r * grow
        const x = p.x + Math.cos(b.ang) * b.dist * grow
        const y = p.y + Math.sin(b.ang) * b.dist * grow * 0.8
        const red = b.hue < 0.5 ? 255 : 230
        const green = b.hue < 0.5 ? 30 : 12
        const g = ctx.createRadialGradient(x, y, 0, x, y, r)
        g.addColorStop(0, `rgba(${red},${green},60,${(b.a * fade).toFixed(3)})`)
        g.addColorStop(0.6, `rgba(200,10,40,${(b.a * fade * 0.45).toFixed(3)})`)
        g.addColorStop(1, 'rgba(120,0,20,0)')
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.arc(x, y, r, 0, Math.PI * 2)
        ctx.fill()
      }
    }
    ctx.globalCompositeOperation = 'source-over'
    raf = requestAnimationFrame(tick)
  }
  raf = requestAnimationFrame(tick)

  return () => {
    running = false
    cancelAnimationFrame(raf)
    window.removeEventListener('resize', resize)
  }
}
