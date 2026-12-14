// Hero scroll (Landing Page 01). The hero pins while one scrubbed timeline plays:
// - the title, text and button blur and fade out;
// - the covers (a layer over the hero) rise in columns, each at its own speed;
// - the steps line lights the steps one by one as the scroll passes set points;
// - random covers are cleared (blur + fade) meanwhile, until one cover per
//   column is left; they settle on a line across the centre, column 1 first, then 2, and so on;
// - the background gradient turns clockwise with the scroll.
// The covers in the markup are the source set; they are dealt into columns, repeated as needed.
// Timings: HERO_SCROLL in src/motion.js.
import { gsap, ScrollTrigger } from '/src/main.js'
import { HERO_SCROLL, prefersReducedMotion } from '/src/motion.js'

// Seeded random, so the pattern is the same on every load
const seeded = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

const lerp = (a, b, t) => a + (b - a) * t

export function initHeroScroll() {
  const hero = document.querySelector('.hero')
  const layer = hero?.querySelector('.covers')
  if (!layer || prefersReducedMotion()) return

  const sources = [...layer.querySelectorAll('img')].map((img) => img.getAttribute('src'))
  const intro = hero.querySelector('.hero__intro')
  const steps = hero.querySelector('.steps')
  const bar = hero.querySelector('.steps__progress-bar')
  const glow = hero.querySelector('.lp-glow__frame')
  const header = document.querySelector('.lp-header')
  const { distance, content, glowTurn, steps: stepsLine, columns, clear } = HERO_SCROLL
  const stepItems = [...steps.querySelectorAll('.steps__item')]

  // Where the line ends with `lit` steps lit, as a share of its track: the right edge of the
  // last lit step when the steps sit in one row, else `lit` quarters (two rows on phones)
  const lineEnd = (lit) => {
    if (!lit) return 0
    const oneRow = stepItems.every((item) => item.offsetTop === stepItems[0].offsetTop)
    if (!oneRow) return lit / stepItems.length
    const track = bar.parentElement.getBoundingClientRect()
    return (stepItems[lit - 1].getBoundingClientRect().right - track.left) / track.width
  }
  let lit = -1
  const lightSteps = (progress, instant) => {
    const next = stepsLine.at.filter((at) => progress >= at).length
    if (next === lit && !instant) return
    lit = next
    const { duration, ease } = stepsLine
    gsap.to(bar, { scaleX: lineEnd(lit), duration: instant ? 0 : duration, ease, overwrite: true })
  }

  // Cover order: shuffled once, then read row by row across the columns
  const random = seeded(7)
  const order = sources.map((src) => [random(), src]).sort((a, b) => a[0] - b[0]).map(([, src]) => src)

  const build = () => {
    layer.replaceChildren()
    const count = getComputedStyle(layer).gridTemplateColumns.split(' ').length
    const cols = Array.from({ length: count }, () => {
      const col = document.createElement('div')
      col.className = 'covers__column'
      layer.append(col)
      return col
    })

    // Positions are in the covers layer, which starts above the hero (under the header)
    const shift = -layer.offsetTop
    const height = hero.clientHeight + shift
    const size = cols[0].getBoundingClientRect().width // fractional on fluid columns: keep it exact
    const row = size + parseFloat(getComputedStyle(cols[0]).rowGap)
    // The line sits where the hero content is centred: between the top padding and the steps
    const pad = getComputedStyle(intro)
    const centre = shift + (parseFloat(pad.paddingTop) + hero.clientHeight - parseFloat(pad.paddingBottom)) / 2
    const landTop = centre - size / 2
    // For the header: its fill is complete when the covers line reaches it (main.js)
    hero.dataset.lineTop = landTop - shift
    const stepsTop = shift + steps.offsetTop

    const tl = gsap.timeline({ defaults: { ease: 'none' } })

    tl.fromTo(intro, { autoAlpha: 1, filter: 'blur(0px)' }, { autoAlpha: 0, filter: `blur(${content.blur}px)`, duration: content.end }, 0)
    tl.fromTo(glow, { rotation: 0 }, { rotation: glowTurn, duration: 1 }, 0)

    const ease = gsap.parseEase(columns.ease)
    cols.forEach((col, c) => {
      const rnd = seeded(101 + c)
      const share = count > 1 ? c / (count - 1) : 0
      const land = lerp(columns.firstLand, columns.lastLand, share)
      const startY = height + rnd() * columns.offset * row
      const speed = 1 + (rnd() * 2 - 1) * columns.speedSpread
      // The cover that stays: the one that ends on the line after rising about `travel`
      const keep = Math.max(1, Math.round((columns.travel * height * land * speed - startY + landTop) / row))
      const rise = startY + keep * row - landTop
      const total = keep + 1 + columns.tail

      const covers = Array.from({ length: total }, (_, k) => {
        const item = document.createElement('div')
        item.className = 'covers__item'
        const img = document.createElement('img')
        img.src = order[(k * count + c) % order.length]
        img.alt = ''
        img.width = img.height = 96
        item.append(img)
        col.append(item)
        return item
      })

      tl.fromTo(col, { y: startY }, { y: startY - rise, duration: land, ease: columns.ease }, 0)

      // Where cover k's top is at time t (column offset + its place in the column)
      const topAt = (k, t) => startY - rise * ease(Math.min(t / land, 1)) + k * row
      const from = clear.start + clear.spread * share
      const to = land - clear.duration
      covers.forEach((item, k) => {
        if (k === keep) return
        // Times in the window when the cover is fully on screen, above the steps
        const onScreen = []
        for (let i = 0; i <= 48; i++) {
          const t = lerp(from, to, i / 48)
          const top = topAt(k, t)
          if (top > 0 && top + size < stepsTop) onScreen.push(t)
        }
        const endTop = topAt(k, 1)
        const staysInHero = endTop + size > 0 && endTop < height
        let at = null
        if (onScreen.length && (staysInHero || rnd() < clear.passers)) at = onScreen[Math.floor(rnd() * onScreen.length)]
        else if (staysInHero) at = to // never seen in the window (behind the steps): clear anyway
        if (at === null) return
        tl.fromTo(item, { autoAlpha: 1, filter: 'blur(0px)' }, { autoAlpha: 0, filter: `blur(${clear.blur}px)`, duration: clear.duration, immediateRender: false }, at)
      })
    })

    ScrollTrigger.create({
      animation: tl,
      trigger: hero,
      start: () => `top ${header.offsetHeight}px`,
      end: () => `+=${hero.offsetHeight * distance}`,
      pin: true,
      scrub: true,
      anticipatePin: 1,
      // Pinned first, so the triggers further down are measured with its scroll distance
      refreshPriority: 1,
      onUpdate: (self) => lightSteps(self.progress),
      // Load or resize mid-page: put the line where it belongs straight away
      onRefresh: (self) => lightSteps(self.progress, true),
    })
  }

  let ctx = gsap.context(build)

  // The columns depend on the layout: rebuild when the width (or the height, a lot) changes
  let size = [window.innerWidth, window.innerHeight]
  let timer
  window.addEventListener('resize', () => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      const [w, h] = size
      if (window.innerWidth === w && Math.abs(window.innerHeight - h) < 120) return
      size = [window.innerWidth, window.innerHeight]
      ctx.revert()
      ctx = gsap.context(build)
      ScrollTrigger.refresh()
    }, 200)
  })
}
