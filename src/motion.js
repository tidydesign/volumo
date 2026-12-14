// All timings and easing live here. Animate only transform and opacity.

export const EASE = 'cubic-bezier(.16, 1, .3, 1)'
// GSAP has no cubic-bezier string parser without CustomEase; expo.out is the closest built-in
export const GSAP_EASE = 'expo.out'

export const DURATION = {
  fast: 0.4,
  base: 0.55,
  slow: 0.7,
}

// Hover reveals (toolbar labels): mirrors --ease-out / --duration-hover in tokens.css
export const HOVER = {
  ease: 'ease-out',
  duration: 0.3,
}

// Mini player (Figma prototype "Mini Player"); mirrored in tokens.css
export const PLAYER = {
  waveStep: 0.3, // s per equalizer frame, ease-out-back
  hover: 0.1, // s, play/pause reveal, ease-in-out
  marqueeSpeed: 207 / 7, // px per second (Figma: 207px in 7s, linear)
}

// Menus: delay between items appearing (mirrors --stagger-step in tokens.css)
export const STAGGER_STEP = 0.01

// Menus: panel reveal and item fade (mirrors --ease-out-quad / --duration-menu)
export const MENU = {
  ease: 'cubic-bezier(0.5, 1, 0.89, 1)', // ease-out quad
  duration: 0.3,
  itemOffset: -20, // px, navigation/profile items start 20px higher
}

export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

export const prefersReducedMotion = () => window.matchMedia(REDUCED_MOTION_QUERY).matches

// Action buttons (Add, WAV, cart): how long the green "Done" state stays, ms (mirrors --done-hold)
export const DONE_HOLD = 1600

// Checkout "Purchase successful" popup, seconds. Driven by GSAP only (no CSS mirror needed)
export const SUCCESS = {
  delay: 0.15, // wait for the popup to start appearing
  ring: 0.7, // circle stroke drawn clockwise
  tick: 0.35, // check mark drawn left to right
  rays: 0.75, // rays: the head flies out, the tail catches up and trims the line away
  rayTrimDelay: 0.08, // tail starts this much later than the head
  rayCount: 8,
  rayFrom: 50, // px from the centre: just outside the ring (r 45 + stroke)
  rayTo: 82,
  rayToShort: 74, // every other ray stops a bit closer, so the burst looks less rigid
  spin: 1.4, // gradient square makes a full clockwise turn meanwhile
  timer: 3, // "Go to downloads" fills up, then the popup closes
}

// Landing Page 01 (mirrors --lp-marquee-duration in tokens.css)
export const LANDING = {
  marqueeDuration: 70, // s per loop of the Top 100 strip, linear
  hover: 0.4, // s, button roll and nav underline (--lp-hover-duration)
  headerTheme: 0.5, // s, header dark <-> light crossfade (--lp-header-theme-duration)
  anchorScroll: 1.2, // s, smooth scroll to a section from the header links (Lenis)
  faq: 0.5, // s, FAQ answer opens/closes (icon turn: --lp-faq-duration)
  // A bigger catalogue: stat cards drift up at different speeds while the section scrolls by
  // (yPercent of the card's own height, from section entering to leaving; from 640px)
  catalogueParallax: [
    { from: 30, to: -30 }, // 9 in 10 (sits lower, moves more)
    { from: 10, to: -10 }, // 44%
  ],
  // Volumo helps you find music: the phone drifts up while the section scrolls by
  // (yPercent of the image's height, from section entering to leaving)
  feedParallax: { from: 8, to: -8 },
  // Finale background gradient: one full clockwise turn, linear, endless (--lp-glow-spin-duration)
  glowSpin: 16, // s
}

// Landing Page 01 hero scroll (prototypes/landing-page/hero-scroll.js). The hero pins and one
// scrubbed timeline, 0 → 1, plays over the pinned scroll. Times below are shares of it.
export const HERO_SCROLL = {
  distance: 2.5, // pinned scroll, in hero heights
  content: { end: 0.3, blur: 16 }, // title, text and button blur (px) and fade out by this time
  glowTurn: 360, // deg, background gradient turns clockwise over the whole pin
  // Steps line: no step lit at the start; step k lights up once the scroll passes at[k-1],
  // and the line moves on to it by itself (a tween, not tied to the scroll)
  steps: { at: [0.08, 0.32, 0.56, 0.8], duration: DURATION.slow, ease: GSAP_EASE },
  // Covers: each column rises (its own speed: parallax) until one of its covers sits on the
  // centre line. Column 1 lands first, the last one by lastLand; the rest is a short hold.
  columns: {
    firstLand: 0.45,
    lastLand: 0.88,
    travel: 3.2, // how far a column would rise over the whole pin, in hero heights
    speedSpread: 0.2, // ± share: columns rise at slightly different speeds
    offset: 0.6, // max start offset between columns, in cover rows
    tail: 2, // covers under the one that stays, cleared too, so the column doesn't end abruptly
    ease: 'power2.out', // the rise slows down into the line
  },
  // Clearing: random covers blur and fade out while on screen. A column's clearing starts
  // later the further right it is, so the line fills from left to right.
  clear: {
    start: 0.12, // first column
    spread: 0.25, // added for the last column
    duration: 0.05,
    blur: 12, // px
    passers: 0.5, // chance that a cover which will have left the screen anyway is cleared too
  },
}

// Landing Page 01 text reveals (prototypes/landing-page/text-reveal.js), after natura-2000.
// Scroll-triggered text starts when its top reaches this point of the screen
export const TEXT_REVEAL = {
  start: 'top 85%',
  // Inside the Why DJs track (moved sideways by vertical scroll): when it comes in from the right
  startX: 'left 85%',
  // Titles: each line is a mask, letters rise from under it one after another
  letters: {
    duration: 0.6, // s, one letter
    stagger: 0.02, // s between neighbouring letters
    nextLineAt: 0.3, // next line starts once the previous one is this far through (0-1)
    ease: 'power3.out',
  },
  // Body text: lines fade in from transparent and rise a little, one after another
  lines: {
    fromY: 0.5, // start offset, in line heights
    duration: DURATION.slow,
    stagger: 0.08, // s between lines
    ease: GSAP_EASE,
  },
  // Cards and section buttons: the whole block fades in from transparent and rises,
  // after the section's text has started
  blocks: {
    fromY: 32, // px, buttons
    fromHeight: 0.2, // cards: start offset as a share of the card's own height
    duration: DURATION.slow,
    stagger: 0.05, // s between cards of a group
    delay: 0.3, // s after the block is reached, so the text goes first
    ease: GSAP_EASE,
  },
  // Big cards (catalogue stats, Why DJs, shelf releases): further apart
  cards: { stagger: 0.09 },
  // Build a collection: progressive start, each next card starts this many times lower
  // than the previous one (1.2 = 20% further: 20%, 24%, 28.8% of the card's height)
  perks: { fromHeightStep: 1.2 },
  // Seven questions table: rows fade in one after another, no movement
  rows: { duration: DURATION.slow, stagger: 0.08, ease: GSAP_EASE },
  // First screen on page load, seconds from the start
  hero: { delay: 0.1, lead: 0.5, button: 0.8, steps: 0.9 },
}
