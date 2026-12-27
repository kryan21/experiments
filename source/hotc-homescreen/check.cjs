const puppeteer = require(process.env.HOME + '/workspace/portfolio/testharness/node_modules/puppeteer')
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const CHECKS = process.env.HOME + '/workspace/experiments/checks'
;(async () => {
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  })
  const errors = []

  // desktop
  const p = await browser.newPage()
  p.on('pageerror', (e) => errors.push(String(e).slice(0, 160)))
  p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 160)) })
  await p.setViewport({ width: 1600, height: 900 })
  await p.goto('http://127.0.0.1:8968/', { waitUntil: 'load', timeout: 60000 })
  await wait(2200)
  const fonts = await p.evaluate(async () => {
    await document.fonts.ready
    return {
      playfair700: document.fonts.check('700 68px "Playfair Display"'),
      playfair500: document.fonts.check('500 52px "Playfair Display"'),
      poppins500: document.fonts.check('500 8px "Poppins"'),
    }
  })
  const micro = await p.evaluate(() =>
    [...document.querySelectorAll('span')].some((s) => s.textContent.trim() === 'House On The Clouds'),
  )
  const slide0 = await p.evaluate(() => window.__slide)
  await p.screenshot({ path: CHECKS + '/hotc-hero-desktop.png' })
  // poll for advance within ~9s
  let slide1 = slide0
  for (let i = 0; i < 45 && slide1 === slide0; i++) {
    await wait(200)
    slide1 = await p.evaluate(() => window.__slide)
  }
  await wait(1400) // crossfade settle
  await p.screenshot({ path: CHECKS + '/hotc-hero-slide2.png' })
  // header not sticky
  await p.evaluate(() => window.scrollTo(0, 600))
  await wait(700)
  const headerBottom = await p.evaluate(() => {
    const h = document.querySelector('header')
    return h ? h.getBoundingClientRect().bottom : null
  })
  // intro
  await p.evaluate(() => window.scrollTo(0, window.innerHeight))
  await wait(1600)
  await p.screenshot({ path: CHECKS + '/hotc-intro-desktop.png' })
  await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await wait(1200)
  await p.screenshot({ path: CHECKS + '/hotc-grid-desktop.png' })

  // phone
  const m = await browser.newPage()
  m.on('pageerror', (e) => errors.push(String(e).slice(0, 160)))
  await m.setViewport({ width: 393, height: 852, isMobile: true, hasTouch: true })
  await m.goto('http://127.0.0.1:8968/', { waitUntil: 'load', timeout: 60000 })
  await wait(2200)
  await m.screenshot({ path: CHECKS + '/hotc-hero-phone.png' })
  await m.tap('button[aria-label="Open menu"]')
  await wait(900)
  await m.screenshot({ path: CHECKS + '/hotc-menu-phone.png' })
  await m.tap('button[aria-label="Close menu"]')
  await wait(500)
  await m.evaluate(() => window.scrollTo(0, window.innerHeight))
  await wait(1400)
  await m.screenshot({ path: CHECKS + '/hotc-intro-phone.png' })

  console.log(JSON.stringify({ fonts, micro, slide0, slide1, headerBottom, errors }))
  await browser.close()
})().catch((e) => { console.error('FATAL', e); process.exit(1) })
