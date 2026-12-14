// Reveals (after natura-2000):
// - titles: letter by letter, each line is a mask and the letters rise from under it
// - body text: line by line, each line fades in from transparent while rising a little
// - cards and section buttons: whole, from transparent and a little lower, after the text
//   (their own text is not animated)
// Scroll-triggered, once. The first screen plays on page load as one timeline.

import { gsap, ScrollTrigger } from '/src/main.js'
import { SplitText } from 'gsap/SplitText'
import { TEXT_REVEAL, prefersReducedMotion } from '/src/motion.js'

gsap.registerPlugin(SplitText)

const TITLES = 'main h2'

const LINES = [
  '.lp-heading__text',
  '.catalogue__note-title',
  '.catalogue__note-text',
  '.feed__text',
  '.faq__question-text',
  '.finale__text',
].join(', ')

// Groups of cards: [container, cards inside]. The Why DJs cards are handled apart (track)
const CARD_GROUPS = [
  ['.catalogue__stats', '.stat', { card: true, ...TEXT_REVEAL.cards }],
  ['.collection__cards', '.perk', { card: true, ...TEXT_REVEAL.perks }],
  ['.shelf__releases', '.release', { card: true, ...TEXT_REVEAL.cards }],
  ['.reviews__grid', '.review', { card: true }],
]

// Buttons in sections (the hero one plays in the intro)
const BUTTONS = '.finale__lead .lp-button'


const lineHeightOf = (el) => parseFloat(getComputedStyle(el).lineHeight) || el.offsetHeight

// Letters of each line rise in turn; the next line starts once the previous is `nextLineAt` through
const lettersTimeline = (lines, { duration, stagger, nextLineAt, ease }) => {
  const tl = gsap.timeline()
  let start = 0
  lines.forEach((chars) => {
    if (!chars.length) return
    // 120%: the letter starts fully below the mask, including its bleed for descenders
    tl.from(chars, { yPercent: 120, duration, ease, stagger }, start)
    start += (duration + stagger * (chars.length - 1)) * nextLineAt
  })
  return tl
}

const linesTimeline = (lines, lineHeight, { fromY, duration, stagger, ease }) =>
  gsap.timeline().from(lines, { y: fromY * lineHeight, opacity: 0, duration, ease, stagger })

// Re-split on resize (autoSplit): SplitText reverts the old animation and keeps its progress
const splitLetters = (el, play) =>
  SplitText.create(el, {
    type: 'lines, words, chars',
    mask: 'lines',
    linesClass: 'split-line',
    charsClass: 'split-char',
    autoSplit: true,
    onSplit(self) {
      gsap.set(el, { autoAlpha: 1 })
      const lines = self.lines.map((line) => [...line.querySelectorAll('.split-char')])
      return play(lettersTimeline(lines, TEXT_REVEAL.letters))
    },
  })

const splitLines = (el, play) =>
  SplitText.create(el, {
    type: 'lines',
    linesClass: 'split-line',
    autoSplit: true,
    onSplit(self) {
      gsap.set(el, { autoAlpha: 1 })
      return play(linesTimeline(self.lines, lineHeightOf(el), TEXT_REVEAL.lines))
    },
  })

// Paused until the element is reached, then played once. `end: 'max'` keeps the trigger active
// below its start, so text above the screen (a reload halfway down) plays at once.
// Cards in the Why DJs track are reached when they come in from the right.
// A re-split on resize replaces the element's trigger.
const triggers = new WeakMap()
const onReach = (el, track) => (tl) => {
  tl.pause()
  triggers.get(el)?.kill()
  const containerAnimation = track && el.closest('.why__track') ? track : null
  triggers.set(
    el,
    containerAnimation
      ? ScrollTrigger.create({ trigger: el, containerAnimation, start: TEXT_REVEAL.startX, once: true, onEnter: () => tl.play() })
      : ScrollTrigger.create({ trigger: el, start: TEXT_REVEAL.start, end: 'max', once: true, onEnter: () => tl.play() }),
  )
  return tl
}

// Blocks fade in and rise; used on scroll and when the shelf tabs swap the releases.
// Buttons rise a fixed fromY; cards (card: true) a share of their own height, so a small
// card moves a little and a tall one more. In px (y), so it stacks with the catalogue
// parallax, which moves yPercent.
export const revealBlocks = (els, { delay = 0, card = false, fromHeightStep = 1, stagger = TEXT_REVEAL.blocks.stagger } = {}) => {
  if (prefersReducedMotion()) return null
  const { duration, ease, fromY, fromHeight } = TEXT_REVEAL.blocks
  return gsap.fromTo(
    els,
    { autoAlpha: 0, y: card ? (i, el) => el.offsetHeight * fromHeight * fromHeightStep ** i : fromY },
    { autoAlpha: 1, y: 0, duration, ease, stagger, delay, overwrite: 'auto' },
  )
}

// One trigger per group; the cards are looked up when it fires, so a group whose content
// changed meanwhile (shelf tabs) animates what is there now
const revealGroupOnReach = (container, cards, options = {}) => {
  ScrollTrigger.create({
    trigger: container,
    start: TEXT_REVEAL.start,
    end: 'max',
    once: true,
    onEnter: () => revealBlocks(container.querySelectorAll(cards), { delay: TEXT_REVEAL.blocks.delay, ...options }),
  })
}

// Why DJs: only the cards on screen when the section arrives come in (together); the ones
// the horizontal scroll brings in from the right are simply there
const trackCardsOnScreen = (track) => {
  const list = document.querySelector('.why__track')
  if (!list) return []
  const cards = [...list.children]
  return track ? cards.filter((card) => card.offsetLeft < list.clientWidth) : cards
}

// Seven questions: the table rows fade in one after another
const revealRowsOnReach = (table) => {
  const rows = table.querySelectorAll('tr')
  const { duration, stagger, ease } = TEXT_REVEAL.rows
  ScrollTrigger.create({
    trigger: table,
    start: TEXT_REVEAL.start,
    end: 'max',
    once: true,
    onEnter: () => gsap.to(rows, { autoAlpha: 1, duration, stagger, ease, delay: TEXT_REVEAL.blocks.delay }),
  })
}

// `track` is the Why DJs horizontal tween (null when it isn't running)
export function initTextReveals(track) {
  if (prefersReducedMotion()) return

  const title = document.querySelector('.hero__title')
  const lead = document.querySelector('.hero__text')
  const heroButton = document.querySelector('.hero__lead .lp-button')
  const steps = [...document.querySelectorAll('.steps__item')]
  const titles = [...document.querySelectorAll(TITLES)]
  const lines = [...document.querySelectorAll(LINES)]
  const trackCards = trackCardsOnScreen(track)
  const table = document.querySelector('.compare__table')
  const rows = table ? [...table.querySelectorAll('tr')] : []
  const cards = [
    ...trackCards,
    ...CARD_GROUPS.flatMap(([container, card]) => [...document.querySelectorAll(`${container} ${card}`)]),
  ]
  const buttons = [...document.querySelectorAll(BUTTONS)]

  // Hide straight away (no flash of the final state); split once the fonts are in,
  // since the line breaks depend on them
  gsap.set([title, lead, heroButton, ...steps, ...titles, ...lines, ...cards, ...rows, ...buttons].filter(Boolean), { autoAlpha: 0 })

  document.fonts.ready.then(() => {
    const { hero } = TEXT_REVEAL
    const intro = gsap.timeline({ delay: hero.delay })
    const at = (time) => (tl) => {
      intro.add(tl, time)
      return tl
    }
    if (title) splitLetters(title, at(0))
    if (lead) splitLines(lead, at(hero.lead))
    if (heroButton) intro.add(revealBlocks(heroButton), hero.button)
    if (steps.length) {
      intro.fromTo(steps, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: TEXT_REVEAL.lines.duration, ease: TEXT_REVEAL.lines.ease, stagger: TEXT_REVEAL.lines.stagger }, hero.steps)
    }

    titles.forEach((el) => splitLetters(el, onReach(el, track)))
    lines.forEach((el) => splitLines(el, onReach(el, track)))
    if (trackCards.length) {
      ScrollTrigger.create({
        trigger: '.why__track',
        start: TEXT_REVEAL.start,
        end: 'max',
        once: true,
        onEnter: () => revealBlocks(trackCards, { delay: TEXT_REVEAL.blocks.delay, card: true, ...TEXT_REVEAL.cards }),
      })
    }
    if (table) revealRowsOnReach(table)
    CARD_GROUPS.forEach(([container, card, options]) => {
      const el = document.querySelector(container)
      if (el) revealGroupOnReach(el, card, options)
    })
    buttons.forEach((button) => revealGroupOnReach(button.parentElement, ':scope > .lp-button'))
    ScrollTrigger.refresh()
  })
}
