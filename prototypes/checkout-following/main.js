import { initSmoothScroll, gsap } from '/src/main.js'
import { prefersReducedMotion, GSAP_EASE, DURATION, DONE_HOLD, SUCCESS } from '/src/motion.js'
import './style.css'

const lenis = initSmoothScroll()

// Images created from JS must be imported, otherwise Vite leaves them out of the build
const ASSETS = Object.fromEntries(
  Object.entries(import.meta.glob('./assets/*', { eager: true, query: '?url', import: 'default' })).map(([path, url]) => [
    path.replace('./assets/', '').replace(/\.\w+$/, ''),
    url,
  ]),
)

const PRICE = 1.49

/* ───────── Data (Figma page "Checkout") ───────── */

const CART = [
  { id: 'centauri', title: 'Centauri (Techu Remix)', artists: ['Rhaff'], label: 'Tzinah Records', date: '17 Dec 2024', genre: 'Tech House', bpm: '120 bpm', key: 'F♯', duration: '3:22', cover: 'cover-centauri' },
  { id: 'outcast', title: 'Outcast', artists: ['Michael James'], label: 'HOARDER', date: '17 Mar 2023', catalog: 'HOARD011', genre: 'Tech House', bpm: '128 bpm', key: 'A♭ minor', duration: '4:50', cover: 'cover-outcast' },
  {
    id: 'long-island',
    title: 'Long Island Ice Tea',
    artists: ['Admo'],
    label: 'Limousine Dream',
    date: '20 Oct 2023',
    catalog: 'TSOL009',
    genre: 'Microhouse',
    bpm: '3 Tracks',
    duration: '12:58',
    cover: 'cover-long-island',
    album: [
      { title: 'Long Island Ice Tea', duration: '3:50' },
      { title: 'Not Are You Gone (Original Mix)', duration: '3:20' },
      { title: 'I Want', duration: '3:05' },
    ].map((track) => ({ ...track, artists: ['Admo'], label: 'Limousine Dream', date: '20 Oct 2023', catalog: 'HOARY010D', genre: 'Microhouse', bpm: '140 bpm', key: 'A' })),
  },
  { id: 'rassol', title: 'Rassol', artists: ['Matpri'], label: 'HOARY', date: '13 Mar 2023', catalog: 'HOARY010D', genre: 'Microhouse', bpm: '140 bpm', key: 'A', duration: '7:20', cover: 'cover-rassol' },
  { id: 'rotor', title: 'Rotor', artists: ['Matpri'], label: 'HOARDER', date: '17 Mar 2023', catalog: 'HOARD014', genre: 'House', bpm: '132 bpm', key: 'B minor', duration: '6:18', cover: 'cover-rotor' },
  { id: 'friend-request', title: 'Friend Request (Mbius Remix)', artists: ['The Trip'], label: 'Tessellate', date: '17 Mar 2023', genre: 'Tech House', bpm: '130 bpm', key: 'F', duration: '4:55', cover: 'cover-friend-request' },
  { id: 'paid-in-full', title: 'Paid In Full (Sota Remix)', artists: ['Ray Mono'], label: 'mono_cult', date: '13 Oct 2023', catalog: 'MC001', genre: 'Tech House', bpm: '132 bpm', key: 'A♯', duration: '4:44', cover: 'cover-paid-in-full' },
  { id: 'moon-portals', title: 'Moon Portals', artists: ['Rhythm Box'], label: 'Golden Gate Club Records', date: '20 Oct 2023', catalog: 'GGCR034', genre: 'Microhouse', bpm: '140 bpm', key: 'F♯', duration: '5:09', cover: 'cover-moon-portals' },
  { id: 'dance-of-minds', title: 'Dance of Minds', artists: ['Rhythm Box', 'Nomad (MX)'], label: 'Conceptual', date: '14 Feb 2025', genre: 'Microhouse', bpm: '144 bpm', key: 'A♭ minor', duration: '3:25', cover: 'cover-dance-of-minds' },
  { id: 'midnight-trip', title: 'Midnight Trip (Fedo Remix)', artists: ['Rhythm Box', 'Nomad (MX)', 'Fedo'], label: 'Conceptual', date: '14 Feb 2025', genre: 'House', bpm: '140 bpm', key: 'B minor', duration: '5:20', cover: 'cover-dance-of-minds' },
]

// Purchased tracks: the design lists the ten tracks twice (20 rows)
const PURCHASED = [
  { ...CART[0] },
  { ...CART[1], artists: ['Michael James', 'Nolga'] },
  { title: "Sasha's Spaceship", artists: ['Admo'], label: 'Limousine Dream', date: '20 Oct 2023', catalog: 'TSOL009', genre: 'Microhouse', bpm: '145 bpm', key: 'A♭ minor', duration: '3:45', cover: 'cover-sashas-spaceship' },
  ...CART.slice(3, 7),
  { ...CART[7], artists: ['Rhythm Box', 'Nomad (MX)'] },
  ...CART.slice(8),
].map(({ album, ...track }) => track)
const DOWNLOADS = [...PURCHASED, ...PURCHASED]

// "Keep digging": the design has "Tempo • Key • 3:22" placeholders, filled with plausible values
const DIG = [
  { title: 'Nasty', artists: ['Horatio'], label: 'Shodan Records', date: '16 May 2025', genre: 'Tech House', bpm: '126 bpm', key: 'G minor', duration: '6:12', cover: 'cover-nasty' },
  { title: 'Outcast', artists: ['Michael James', 'Nolga'], label: 'HOARDER', date: '17 Mar 2023', catalog: 'HOARD011', genre: 'Tech House', bpm: '128 bpm', key: 'A♭ minor', duration: '4:50', cover: 'cover-outcast-remix' },
  { title: "Let's Rock (Extended Mix)", artists: ['Luv Foundation (UK)'], label: 'Luv Foundation', date: '20 Oct 2023', genre: 'Microhouse', bpm: '132 bpm', key: 'D minor', duration: '5:44', cover: 'cover-lets-rock' },
  { title: 'Fire In My House (Extended Mix)', artists: ['Dario Nunez', 'Nuevayu'], label: 'Adesso Music', date: '16 May 2025', catalog: 'AM115P', genre: 'Tech House', bpm: '127 bpm', key: 'F minor', duration: '5:58', cover: 'cover-fire-in-my-house' },
  { title: 'Jazza (Extended Mix)', artists: ['Matpri'], label: 'HOARDER', date: '17 Mar 2023', catalog: 'HOARD014', genre: 'Minimal /House Deep Tech', bpm: '130 bpm', key: 'C minor', duration: '6:40', cover: 'cover-jazza' },
  { title: 'Transparent', artists: ['Michael James'], label: 'Tessellate', date: '17 Mar 2023', genre: 'Tech House', bpm: '128 bpm', key: 'E minor', duration: '5:16', cover: 'cover-transparent' },
  { title: 'Walking Shadows (Extended Mix)', artists: ['BOTAR'], label: 'mono_cult', date: '13 Oct 2023', catalog: 'MC001', genre: 'Tech House', bpm: '129 bpm', key: 'A minor', duration: '6:03', cover: 'cover-walking-shadows' },
  { title: "Make It's Dance", artists: ['Rhythm Box', 'Nomad (MX)'], label: 'Golden Gate Club Records', date: '20 Oct 2024', catalog: 'GGCR034', genre: 'House', bpm: '124 bpm', key: 'G', duration: '4:36', cover: 'cover-make-its-dance' },
  { title: 'Dance of Minds', artists: ['Rhythm Box'], label: 'Conceptual', date: '14 Feb 2025', genre: 'House', bpm: '144 bpm', key: 'A♭ minor', duration: '3:25', cover: 'cover-faces' },
  { title: '4Eva', artists: ['Anderzz', 'Delanene', 'Volum1k'], label: 'PIXELATE', date: '28 Mar 2025', catalog: 'PIXELATE143', genre: 'House', bpm: '125 bpm', key: 'B♭ minor', duration: '3:22', cover: 'cover-4eva' },
]

const ARTISTS = [
  { name: 'Paul C', photo: 'artist-paul-c' },
  { name: 'Guille Placencia', photo: 'artist-guille-placencia', flag: 'es' },
  { name: 'Brigado Crew', photo: 'artist-brigado-crew', flag: 'pt' },
  { name: 'Manoo', photo: 'artist-manoo', flag: 'fr' },
  { name: 'PWCCA', photo: 'artist-pwcca' },
  { name: 'Ray Okpara', photo: 'artist-ray-okpara', flag: 'de' },
  { name: 'Betoko', photo: 'artist-betoko', flag: 'gb' },
  { name: 'Darius Syrossian', photo: 'artist-darius-syrossian', flag: 'gb' },
  { name: 'Bassel Darwish', photo: 'artist-bassel-darwish', flag: 'es' },
  { name: 'Kevin McKay', photo: 'artist-kevin-mckay' },
  { name: 'PWCCA', photo: 'artist-pwcca' },
  { name: 'Patrick Scuro', photo: 'artist-patrick-scuro', flag: 'de' },
  { name: 'Lola Palmer', photo: 'artist-lola-palmer' },
]

/* ───────── Helpers ───────── */

const $ = (selector, root = document) => root.querySelector(selector)
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)]

const money = (value) => `€${value.toFixed(2)}`
const icon = (name, size = 20, cls = '') => `<img${cls ? ` class="${cls}"` : ''} src="${ASSETS[name]}" alt="" width="${size}" height="${size}" />`
const dots = (parts) => parts.filter(Boolean).join('<i class="dot"></i>')
const toSeconds = (time) => time.split(':').reduce((total, part) => total * 60 + Number(part), 0)

/* ───────── Track rows ───────── */

const ACTIONS = {
  remove: () => `
    <span class="track__price">${money(PRICE)}</span>
    <button class="icon-btn" type="button" aria-label="Remove from cart" data-remove>${icon('delete')}</button>`,
  add: () => `
    <span class="split">
      <button class="chip chip--black" type="button" data-done>${icon('plus')}<span class="chip__label">Add</span></button>
      <button class="chip chip--black chip--square" type="button" aria-label="Add to…">${icon('chevron-down-light')}</button>
    </span>`,
  download: () => `
    <span class="split">
      <button class="chip chip--primary chip--wav" type="button" data-done>${icon('download-small')}<span class="chip__label">WAV</span></button>
      <button class="chip chip--primary chip--square" type="button" aria-label="Choose format">${icon('chevron-down-white')}</button>
    </span>`,
  buy: () => `
    <span class="split">
      <button class="chip chip--black" type="button" data-done>${icon('cart-outlined')}<span class="chip__label">${money(PRICE)}</span></button>
      <button class="chip chip--black chip--square" type="button" aria-label="Buy now">${icon('flash')}</button>
    </span>`,
}

const checkbox = (label) => `
  <label class="checkbox track__check">
    <input class="sr-only" type="checkbox" data-row-check aria-label="Select ${label}" />
    <span class="checkbox__box" aria-hidden="true"></span>
  </label>`

/**
 * kind: cart | child | downloads | dig
 * The artist line goes first for purchased tracks (and for cart tracks on mobile), as in Figma.
 */
function trackRow(track, kind, index = 0) {
  const lead = {
    cart: checkbox(track.title),
    child: `<button class="track__play" type="button" aria-label="Play ${track.title}">${icon('play', 16)}</button>`,
    downloads: `<span class="track__num">${String(index + 1).padStart(2, '0')}</span>${checkbox(track.title)}`,
    dig: '',
  }[kind]

  const actions = {
    cart: ACTIONS.remove(),
    child: '',
    downloads: `<span class="track__buy">${ACTIONS.remove()}</span><span class="track__tools">${ACTIONS.add()}${ACTIONS.download()}</span>`,
    dig: `<span class="track__tools track__tools--dig">${ACTIONS.add()}${ACTIONS.buy()}</span>`,
  }[kind]

  const badge = track.album ? '<span class="badge">Album</span>' : ''
  const namesClass = ['track__names', track.album || kind === 'child' ? 'track__names--title-first' : '', `track__names--${kind}`].join(' ')

  return `
    <li class="track track--${kind}" ${track.id ? `data-id="${track.id}"` : ''}>
      <div class="track__main">
        ${lead}
        ${kind === 'child' ? '' : `<img class="track__cover" src="${ASSETS[track.cover]}" alt="" width="28" height="28" loading="lazy" />`}
        <div class="${namesClass}">
          <span class="track__title"><span class="track__ellipsis">${track.title}</span>${badge}</span>
          <span class="track__artists">${dots(track.artists)}</span>
        </div>
      </div>
      <div class="track__col">
        <span class="track__ellipsis">${track.label}</span>
        <span class="track__meta">${dots([track.date, track.catalog])}</span>
      </div>
      <div class="track__col">
        <span class="track__ellipsis">${track.genre}</span>
        <span class="track__meta">${dots([track.bpm, track.key, track.duration])}</span>
      </div>
      <div class="track__actions">${actions}</div>
    </li>`
}

/* ───────── State ───────── */

const state = {
  cart: CART.map((item) => item.id),
  purchased: false,
  orderExpanded: false,
}

const cartItems = () => state.cart.map((id) => CART.find((item) => item.id === id))
const cartTotal = () => state.cart.length * PRICE

/* ───────── Render ───────── */

const cartList = $('[data-cart-list]')
const orderList = $('[data-order-list]')
const orderRest = $('[data-order-rest]')
const orderRestList = $('[data-order-rest-list]')
const orderMore = $('[data-order-more]')
const ORDER_PREVIEW = 3

function renderCart() {
  cartList.innerHTML = cartItems()
    .map((item) => trackRow(item, 'cart') + (item.album ? item.album.map((child) => trackRow(child, 'child')).join('') : ''))
    .join('')
  $('[data-cart-empty]').hidden = state.cart.length > 0
  $('[data-select-all="cart"]').checked = false
}

const orderItem = (item) => `
  <li class="order__item" data-id="${item.id}">
    <button class="icon-btn" type="button" aria-label="Remove ${item.title}" data-remove>${icon('minus-circle')}</button>
    <img class="track__cover" src="${ASSETS[item.cover]}" alt="" width="28" height="28" />
    <span class="track__names track__names--title-first">
      <span class="track__title"><span class="track__ellipsis">${item.title}</span></span>
      <span class="track__artists">${dots(item.artists)}</span>
    </span>
    <span class="order__price">${money(PRICE)}</span>
  </li>`

function setOrderMore() {
  orderMore.setAttribute('aria-expanded', String(state.orderExpanded))
  $('[data-order-more-label]').textContent = state.orderExpanded ? 'Fewer tracks' : 'More tracks'
  orderRest.inert = !state.orderExpanded
}

function renderOrder() {
  const items = cartItems()
  orderList.innerHTML = items.slice(0, ORDER_PREVIEW).map(orderItem).join('')
  orderRestList.innerHTML = items.slice(ORDER_PREVIEW).map(orderItem).join('')
  gsap.killTweensOf(orderRest)
  orderRest.style.height = state.orderExpanded ? 'auto' : '0px'
  orderMore.hidden = items.length <= ORDER_PREVIEW
  setOrderMore()
}

// More tracks / Fewer tracks: the rest of the list slides open
function toggleOrder() {
  state.orderExpanded = !state.orderExpanded
  setOrderMore()
  const height = state.orderExpanded ? 'auto' : 0
  if (prefersReducedMotion()) {
    orderRest.style.height = state.orderExpanded ? 'auto' : '0px'
    return
  }
  gsap.to(orderRest, { height, duration: DURATION.base, ease: GSAP_EASE, overwrite: true })
  if (state.orderExpanded) {
    gsap.fromTo(
      orderRestList.children,
      { opacity: 0, y: -8 },
      { opacity: 1, y: 0, duration: DURATION.base, ease: GSAP_EASE, stagger: 0.03, clearProps: 'opacity,transform' },
    )
  }
}

// Counters: totals, sidebar pills, tab bar badge
function renderCounters() {
  const count = state.purchased ? 0 : state.cart.length
  const total = money(state.purchased ? 0 : cartTotal())
  $$('[data-cart-count]').forEach((node) => (node.textContent = count))
  $$('[data-cart-total]').forEach((node) => (node.textContent = total))
  $('[data-tab-badge]').hidden = count === 0

  const seconds = cartItems().reduce((sum, item) => sum + toSeconds(item.duration), 0)
  $('[data-cart-time]').innerHTML = `<span class="stats__num">${Math.floor(seconds / 60)}</span><span class="stats__unit">m</span><span class="stats__num">${seconds % 60}</span><span class="stats__unit">s</span>`

  // After the purchase the cart pill shows only "0" and downloads turns green (Figma "Download")
  $('[data-pill-cart]').classList.toggle('pill--plain', state.purchased)
  const downloads = $('[data-pill-downloads]')
  downloads.textContent = state.purchased ? PURCHASED.length : 0
  downloads.classList.toggle('pill--green', state.purchased)

  $$('[data-checkout-open]').forEach((node) => node.classList.toggle('is-disabled', state.cart.length === 0))
}

function renderAll() {
  renderCart()
  renderOrder()
  renderCounters()
}

$('[data-download-list]').innerHTML = DOWNLOADS.map((track, index) => trackRow(track, 'downloads', index)).join('')
$('[data-dig-list]').innerHTML = DIG.map((track) => trackRow(track, 'dig')).join('')

const artistCard = (artist) => `
  <li>
    <a class="artist" href="#">
      <span class="artist__photo">
        <img class="artist__img" src="${ASSETS[artist.photo]}" alt="" width="120" height="120" loading="lazy" />
        ${artist.flag ? `<img class="artist__flag" src="${ASSETS[`flag-${artist.flag}`]}" alt="" width="24" height="16" />` : ''}
      </span>
      <span class="artist__name">${artist.name}</span>
    </a>
  </li>`

$('[data-artist-row]').innerHTML = ARTISTS.slice(0, 9).map(artistCard).join('')
$('[data-artist-grid]').innerHTML = ARTISTS.map(artistCard).join('')

/* ───────── Cart interactions ───────── */

function removeFromCart(ids) {
  state.cart = state.cart.filter((id) => !ids.includes(id))
  if (state.cart.length <= ORDER_PREVIEW) state.orderExpanded = false
  renderAll()
  if (state.cart.length === 0 && location.hash === '#checkout') location.hash = '#cart'
}

cartList.addEventListener('click', (event) => {
  const button = event.target.closest('[data-remove]')
  if (button) removeFromCart([button.closest('[data-id]').dataset.id])
})

cartList.addEventListener('change', () => {
  const boxes = $$('[data-row-check]', cartList)
  $('[data-select-all="cart"]').checked = boxes.length > 0 && boxes.every((box) => box.checked)
})

$('[data-select-all="cart"]').addEventListener('change', (event) => {
  $$('[data-row-check]', cartList).forEach((box) => (box.checked = event.target.checked))
})

$('[data-remove-selected]').addEventListener('click', () => {
  const ids = $$('[data-row-check]:checked', cartList).map((box) => box.closest('[data-id]').dataset.id)
  if (ids.length) removeFromCart(ids)
})

$('.order__items').addEventListener('click', (event) => {
  const button = event.target.closest('[data-remove]')
  if (button) removeFromCart([button.closest('[data-id]').dataset.id])
})

orderMore.addEventListener('click', toggleOrder)

$$('[data-checkout-open]').forEach((link) =>
  link.addEventListener('click', (event) => {
    if (state.cart.length === 0) event.preventDefault()
  }),
)

/* ───────── "Done" state on action buttons (Figma "Done" variant) ───────── */

document.addEventListener('click', (event) => {
  const button = event.target.closest('[data-done]')
  if (!button || button.classList.contains('is-done')) return
  if (!$('.done', button)) {
    button.insertAdjacentHTML('beforeend', `<span class="done" aria-hidden="true">${icon('check-black')}<span>Done</span></span>`)
  }
  button.classList.add('is-done')
  setTimeout(() => button.classList.remove('is-done'), DONE_HOLD)
})

/* ───────── Follow suggestions ───────── */

// "Follow now" scrolls down to "Hear their next release first" (the hash stays, it drives the flow)
$$('[data-scroll-to]').forEach((link) =>
  link.addEventListener('click', (event) => {
    event.preventDefault()
    const target = $(link.getAttribute('href'))
    const offset = -$('.head').offsetHeight
    if (lenis) lenis.scrollTo(target, { offset, duration: 1.2 })
    else window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY + offset, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }),
)

$$('.tabs__tab').forEach((tab) =>
  tab.addEventListener('click', () => {
    $$('.tabs__tab').forEach((other) => other.setAttribute('aria-selected', String(other === tab)))
  }),
)

$$('[data-scroll]').forEach((button) =>
  button.addEventListener('click', () => {
    const area = $(`[data-scroll-area="${button.dataset.scrollTarget}"]`)
    area.scrollBy({ left: Number(button.dataset.scroll) * area.clientWidth * 0.8, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }),
)

const artistRow = $('[data-scroll-area="artists"]')
artistRow.addEventListener('scroll', () => {
  const [prev, next] = $$('[data-scroll-target="artists"]')
  prev.disabled = artistRow.scrollLeft <= 0
  next.disabled = artistRow.scrollLeft + artistRow.clientWidth >= artistRow.scrollWidth - 1
})

/* ───────── Purchase successful: drawn check, spinning glow, timer button ───────── */

const success = $('[data-modal="success"]')
const successParts = {
  glow: $('.success__glow', success),
  ring: $('.success__ring', success),
  tick: $('.success__tick', success),
  rays: $$('.success__ray', success),
  timer: $('[data-success-timer]', success),
}
let successTimeline = null

successParts.rays.forEach((ray, index) => gsap.set(ray, { rotation: (360 / SUCCESS.rayCount) * index }))

function playSuccess() {
  successTimeline?.kill()
  const { glow, ring, tick, rays, timer } = successParts
  const sparks = rays.map((ray) => ray.firstElementChild)
  const timeline = gsap.timeline()

  // The timer runs from the moment the popup opens; when it is full the popup closes
  timeline.fromTo(timer, { scaleX: 0 }, { scaleX: 1, duration: SUCCESS.timer, ease: 'none' }, 0)
  timeline.call(() => {
    if (location.hash === '#success') location.hash = '#downloads'
  }, null, SUCCESS.timer)

  if (prefersReducedMotion()) {
    gsap.set([ring, tick], { strokeDashoffset: 0, opacity: 1 })
    gsap.set(sparks, { opacity: 0 })
    successTimeline = timeline
    return
  }

  const start = SUCCESS.delay
  const tickAt = start + SUCCESS.ring
  const raysAt = tickAt + SUCCESS.tick * 0.6
  timeline
    .fromTo(glow, { x: 0, y: 0, xPercent: -50, yPercent: -50, rotation: -45 }, { rotation: 315, duration: SUCCESS.spin, ease: 'power2.inOut' }, start)
    // Strokes stay hidden until their turn (round caps would show a dot at zero length)
    .set([ring, tick], { strokeDashoffset: 100, opacity: 0 }, 0)
    .set(ring, { opacity: 1 }, start)
    .to(ring, { strokeDashoffset: 0, duration: SUCCESS.ring, ease: 'power2.inOut' }, start)
    .set(tick, { opacity: 1 }, tickAt)
    .to(tick, { strokeDashoffset: 0, duration: SUCCESS.tick, ease: 'power2.out' }, tickAt)
  successTimeline = timeline

  // Rays work like a trim path: the head keeps flying out and decelerating,
  // the tail starts later, accelerates and catches the head, so the line grows, then gets eaten
  const rayLength = sparks[0].offsetWidth
  sparks.forEach((spark, index) => {
    const ray = { head: SUCCESS.rayFrom, tail: SUCCESS.rayFrom }
    const to = index % 2 ? SUCCESS.rayToShort : SUCCESS.rayTo
    const setX = gsap.quickSetter(spark, 'x', 'px')
    const setScale = gsap.quickSetter(spark, 'scaleX')
    const render = () => {
      setX(ray.tail)
      setScale(Math.max(ray.head - ray.tail, 0) / rayLength)
    }
    timeline
      .set(spark, { opacity: 1, x: SUCCESS.rayFrom, scaleX: 0 }, raysAt)
      .to(ray, { head: to, duration: SUCCESS.rays, ease: 'power3.out', onUpdate: render }, raysAt)
      .to(ray, { tail: to, duration: SUCCESS.rays - SUCCESS.rayTrimDelay, ease: 'power2.out', onUpdate: render }, raysAt + SUCCESS.rayTrimDelay)
      .set(spark, { opacity: 0 }, raysAt + SUCCESS.rays)
  })
  // Before the burst the rays are hidden (replays reset them too)
  timeline.set(sparks, { opacity: 0 }, 0)
}

function stopSuccess() {
  successTimeline?.kill()
  successTimeline = null
}

/* ───────── Flow: hash → page + popup ───────── */

// #cart → #checkout → #success → #downloads → #follow
const STEPS = {
  cart: { view: 'cart' },
  checkout: { view: 'cart', modal: 'checkout' },
  // Behind the success popup the cart is still as it was (Figma "Success")
  success: { view: 'cart', modal: 'success' },
  downloads: { view: 'downloads', purchased: true },
  follow: { view: 'downloads', modal: 'follow', purchased: true },
}

let currentView = null
let currentModal = null

function showView(name) {
  if (name === currentView) return
  currentView = name
  $$('[data-view]').forEach((view) => (view.hidden = view.dataset.view !== name))
  if (lenis) lenis.scrollTo(0, { immediate: true })
  else window.scrollTo(0, 0)

  $$('.sidebar__link').forEach((link) => link.classList.toggle('sidebar__link--active', link.getAttribute('href') === `#${name}`))

  // "Your music is ready" appears at once, without the page fade
  if (name !== 'downloads' && !prefersReducedMotion()) {
    gsap.fromTo(`[data-view="${name}"]`, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: DURATION.slow, ease: GSAP_EASE, clearProps: 'transform,opacity' })
  }
}

function showModal(name) {
  if (name === currentModal) return
  if (currentModal === 'success') stopSuccess()
  currentModal = name
  if (name === 'success') playSuccess()
  $$('[data-modal]').forEach((modal) => {
    const open = modal.dataset.modal === name
    modal.classList.toggle('is-open', open)
    modal.inert = !open
  })
  document.documentElement.classList.toggle('is-locked', Boolean(name))
  if (lenis) name ? lenis.stop() : lenis.start()
  if (name) requestAnimationFrame(() => $(`[data-modal="${name}"] [data-close]`)?.focus({ preventScroll: true }))
}

function route() {
  const key = location.hash.slice(1)
  const step = STEPS[key] ?? STEPS.cart
  const purchased = Boolean(step.purchased)

  // Back to the cart after buying starts the flow again with a full cart
  if (state.purchased && !purchased) {
    state.cart = CART.map((item) => item.id)
    state.orderExpanded = false
  }
  if (key === 'checkout' && state.cart.length === 0) {
    location.replace('#cart')
    return
  }
  state.purchased = purchased
  renderAll()
  // Popup first: Lenis must be running again before the new page scrolls to the top
  showModal(step.modal ?? null)
  showView(step.view)
}

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !currentModal) return
  const close = $(`[data-modal="${currentModal}"] [data-close]`)
  if (close) location.hash = close.getAttribute('href')
})

$$('[data-modal]').forEach((modal) => (modal.inert = true))
window.addEventListener('hashchange', route)
route()
requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add('is-ready')))

const downloadList = $('[data-download-list]')
$('[data-select-all="downloads"]').addEventListener('change', (event) => {
  $$('[data-row-check]', downloadList).forEach((box) => (box.checked = event.target.checked))
})
