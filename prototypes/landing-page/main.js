import { initSmoothScroll, gsap, ScrollTrigger } from '/src/main.js'
import { LANDING, TEXT_REVEAL, prefersReducedMotion } from '/src/motion.js'
import { GENRES } from './releases.js'
import { initTextReveals, revealBlocks } from './text-reveal.js'
import { initHeroScroll } from './hero-scroll.js'
import viewMoreCircle from './assets/view-more-circle.svg?url'
import arrowDark from './assets/icon-arrow-right-dark.svg?url'
import './style.css'

const lenis = initSmoothScroll()

// Hero: the first screen is header + intro + steps bar, so the intro needs the bar's real height
function measureSteps() {
  const hero = document.querySelector('.hero')
  const steps = hero.querySelector('.steps')
  const update = () => hero.style.setProperty('--lp-steps-height', `${steps.offsetHeight}px`)
  new ResizeObserver(update).observe(steps)
  update()
}

// The finale's background gradient also covers the footer (one frame in Figma)
function measureFooter() {
  const footer = document.querySelector('.lp-footer')
  const update = () => document.documentElement.style.setProperty('--lp-footer-height', `${footer.offsetHeight}px`)
  new ResizeObserver(update).observe(footer)
  update()
}

// A bigger catalogue: the stat cards drift up at different speeds while the section passes.
// yPercent, so it stacks with the reveal (which moves y). Two columns only: stacked on a
// phone, cards moving at different speeds would run into each other.
function initCatalogueParallax() {
  const section = document.querySelector('.catalogue')
  if (!section || prefersReducedMotion()) return
  const cards = section.querySelectorAll('.stat')
  gsap.matchMedia().add('(min-width: 640px)', () => {
    cards.forEach((card, i) => {
      const { from, to } = LANDING.catalogueParallax[i] ?? LANDING.catalogueParallax.at(-1)
      gsap.fromTo(card, { yPercent: from }, {
        yPercent: to,
        ease: 'none',
        scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: true },
      })
    })
  })
}

// Volumo helps you find music: the phone drifts up as the section passes (yPercent, scrubbed)
function initFeedParallax() {
  const section = document.querySelector('.feed')
  const phone = section?.querySelector('.feed__phone')
  if (!phone || prefersReducedMotion()) return
  const { from, to } = LANDING.feedParallax
  gsap.fromTo(phone, { yPercent: from }, {
    yPercent: to,
    ease: 'none',
    scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: true },
  })
}

// Why DJs switch: the section pins and vertical scroll moves the cards sideways.
// With reduced motion the track stays a plain horizontal scroller.
function initWhyTrack() {
  if (prefersReducedMotion()) return null

  const section = document.querySelector('.why')
  const track = section.querySelector('.why__track')
  section.classList.add('why--pinned')

  // How far the last card has to travel to end at the right gutter
  const distance = () => {
    const last = track.lastElementChild
    const gutter = parseFloat(getComputedStyle(track).paddingRight)
    return Math.max(0, last.offsetLeft + last.offsetWidth + gutter - track.clientWidth)
  }

  return gsap.to(track, {
    x: () => -distance(),
    ease: 'none',
    scrollTrigger: {
      trigger: section,
      start: 'center center',
      end: () => `+=${distance()}`,
      pin: true,
      scrub: true,
      invalidateOnRefresh: true,
    },
  })
}

// Header: sticky, takes the colour of the section under it.
// Checked against live positions on every scroll frame: ScrollTrigger start/end values
// computed before the Why pin existed were off by the pin's scroll distance.
function initHeaderTheme() {
  const header = document.querySelector('.lp-header')
  const sections = [...document.querySelectorAll('main section, .lp-footer')]
  let light = null
  const hero = document.querySelector('.hero')
  const finale = document.querySelector('.finale')
  let fill = null

  const update = () => {
    // See-through over the hero, pinned part included. Once the hero itself moves up, the
    // fill comes in with the scroll and is complete when the covers line reaches the header
    // (no covers with reduced motion: then by the hero's top padding)
    const moved = header.offsetHeight - hero.getBoundingClientRect().top
    const lineTop = Number(hero.dataset.lineTop) || parseFloat(getComputedStyle(hero).paddingTop)
    // The line sits lineTop below the hero top, which starts right under the header
    const reach = Math.max(1, lineTop)
    // The finale mirrors it: the fill fades out as the finale comes up and is gone once the
    // finale's top reaches the top of the screen (its glow runs on under the footer)
    const finaleFill = finale.getBoundingClientRect().top / parseFloat(getComputedStyle(finale).paddingTop)
    const shown = Math.min(1, Math.max(0, Math.min(moved / reach, finaleFill)))
    const nextFill = Math.round(shown * 100) / 100
    if (nextFill !== fill) {
      fill = nextFill
      header.style.setProperty('--lp-header-fill', fill)
    }
    // The section under the header's vertical middle decides
    const y = header.offsetHeight / 2
    // A pinned section leaves its pin-spacer's empty padding around it: when no section is
    // under the header, the nearest one decides
    let current = null
    let nearest = Infinity
    for (const section of sections) {
      const { top, bottom } = section.getBoundingClientRect()
      const gap = top > y ? top - y : bottom <= y ? y - bottom : 0
      if (gap < nearest) {
        nearest = gap
        current = section
      }
      if (gap === 0) break
    }
    const next = Boolean(current?.classList.contains('lp-section--light'))
    if (next === light) return
    light = next
    header.classList.toggle('lp-header--light', light)
  }

  gsap.ticker.add(update)
  update()
}

// Header links: smooth scroll to the section (Lenis); the section top lands under the
// header, so the header already has the section's colour on arrival
function initAnchors(lenis) {
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    const id = link.getAttribute('href').slice(1)
    const target = id && document.getElementById(id)
    if (!target) return
    link.addEventListener('click', (event) => {
      event.preventDefault()
      if (lenis) lenis.scrollTo(target, { duration: LANDING.anchorScroll })
      else target.scrollIntoView()
      history.replaceState(null, '', `#${id}`)
    })
  })
}

// Buttons and genre tabs: wrap the label (and the icon) so they can roll on hover
// (see .roll in style.css). The copies are aria-hidden, so screen readers read the label once.
function initButtonHover() {
  const roll = (nodes, modifier = '') => {
    const wrap = document.createElement('span')
    wrap.className = `roll ${modifier}`.trim()
    const item = document.createElement('span')
    item.className = 'roll__item'
    item.append(...nodes)
    const next = item.cloneNode(true)
    next.classList.add('roll__item--next')
    next.setAttribute('aria-hidden', 'true')
    wrap.append(item, next)
    return wrap
  }

  document.querySelectorAll('.lp-button, .genre').forEach((button) => {
    button.classList.add('roll-host')
    const icon = button.querySelector('img')
    const text = [...button.childNodes].filter((node) => node !== icon && node.textContent.trim())
    const label = document.createElement('span')
    label.textContent = text.map((node) => node.textContent.trim()).join(' ')
    text.forEach((node) => node.remove())
    button.textContent = ''
    if (icon) button.append(roll([icon], 'roll--x'))
    button.append(roll([label]))
  })
}

// New on the shelf: genre tabs swap the releases
function initShelf() {
  const tabs = [...document.querySelectorAll('.genre')]
  const list = document.querySelector('.shelf__releases')

  // Cards are narrow: show only the first artist of a collaboration
  const firstArtist = (artists) => artists.split(/,\s*| \| /)[0]

  const card = ({ title, artists, cover }) => `
    <li class="release" style="--release-art: url(${cover})">
      <img class="release__cover" src="${cover}" alt="" width="240" height="240" />
      <div class="release__info"><p class="release__title">${title}</p><p class="release__artist">${firstArtist(artists)}</p></div>
    </li>`

  const moreCard = (genre) => `
    <li class="release release--more">
      <a class="release__more-link roll-host" href="#">
        <span class="release__more-art">
          <span class="release__more-circle"><img src="${viewMoreCircle}" alt="" width="78" height="78" /></span>
          <span class="roll roll--x"><span class="roll__item"><img src="${arrowDark}" alt="" width="20" height="20" /></span><span class="roll__item roll__item--next" aria-hidden="true"><img src="${arrowDark}" alt="" width="20" height="20" /></span></span>
        </span>
        <span class="release__info release__info--more"><span class="release__title">View more</span><span class="release__artist">This week’s picks in ${genre}</span></span>
      </a>
    </li>`

  let current = 0
  const select = (index) => {
    if (index === current) return
    current = index
    tabs.forEach((tab, i) => {
      const active = i === index
      tab.classList.toggle('genre--active', active)
      tab.setAttribute('aria-selected', String(active))
      tab.tabIndex = active ? 0 : -1
    })
    const genre = GENRES[index]
    list.innerHTML = genre.releases.map(card).join('') + moreCard(genre.name)
    revealBlocks(list.children, { card: true, ...TEXT_REVEAL.cards })
  }

  tabs.forEach((tab, i) => {
    tab.tabIndex = i === 0 ? 0 : -1
    tab.addEventListener('click', () => select(i))
    // Arrow keys move between tabs (ARIA tabs pattern)
    tab.addEventListener('keydown', (event) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key]
      if (!step) return
      const next = (i + step + tabs.length) % tabs.length
      select(next)
      tabs[next].focus()
    })
  })

  // Preload the other genres' covers so switching doesn't flash
  GENRES.flatMap((genre) => genre.releases).forEach(({ cover }) => {
    new Image().src = cover
  })
}

// FAQ: an accordion, one answer open at a time. The answer's height is animated (the only way
// to push the questions below smoothly); the icon turn is CSS (.faq__item--open)
function initFaq() {
  const items = [...document.querySelectorAll('.faq__item')]
  const reduced = prefersReducedMotion()
  const bodyOf = (item) => item.querySelector('.faq__body')
  const ease = 'power3.out'

  const mark = (item, open) => {
    item.classList.toggle('faq__item--open', open)
    item.querySelector('.faq__question').setAttribute('aria-expanded', String(open))
  }

  // Sections below move: let the scroll triggers measure again
  const settle = () => ScrollTrigger.refresh()

  const open = (item) => {
    mark(item, true)
    item.open = true
    if (reduced) return settle()
    gsap.fromTo(
      bodyOf(item),
      { height: 0, opacity: 0 },
      { height: 'auto', opacity: 1, duration: LANDING.faq, ease, overwrite: true, onComplete: settle },
    )
  }

  const close = (item) => {
    mark(item, false)
    if (reduced) {
      item.open = false
      return settle()
    }
    gsap.to(bodyOf(item), {
      height: 0,
      opacity: 0,
      duration: LANDING.faq,
      ease,
      overwrite: true,
      onComplete: () => {
        item.open = false
        gsap.set(bodyOf(item), { clearProps: 'height,opacity' })
        settle()
      },
    })
  }

  items.forEach((item) => {
    mark(item, item.open)
    item.querySelector('.faq__question').addEventListener('click', (event) => {
      event.preventDefault()
      if (item.classList.contains('faq__item--open')) return close(item)
      items.filter((other) => other !== item && other.classList.contains('faq__item--open')).forEach(close)
      open(item)
    })
  })
}

measureSteps()
measureFooter()
initButtonHover()
initAnchors(lenis)
initHeaderTheme()
initHeroScroll()
const whyTrack = initWhyTrack()
initShelf()
initFaq()
initCatalogueParallax()
initFeedParallax()
initTextReveals(whyTrack)

// Fonts change text heights, which moves the pinned section's start
document.fonts.ready.then(() => ScrollTrigger.refresh())
