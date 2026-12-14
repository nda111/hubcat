// The home page's hero, lit: a shade comes down from the top of the page (styles.css: .hero-shade), and a beam of light shines on the
// logo, lifting the shade where it falls. The light is just past the edge of the screen (the top, or a side), on the line from the cat's
// neck in the logo through the pointer: the pointer is always between the two. The beam is as wide at the logo however far the light is.
// The logo and the hero's words cast shadows away from the light: longer, softer and fainter the farther they are from it. Without a mouse
// (a touch screen), a phone's tilt turns it round instead; with less motion wanted, or neither, it stays still straight above the neck. One frame at a time, only while it moves:
// CSS variables on the hero, read by styles.css.
import { useEffect, type RefObject } from 'react'
import { useScroller } from '@corecat/ui/components/scroll-area'

/** How far past the edge of the screen the light is (px) */
const PAST = 80
/** The farthest the light goes round from straight above the neck, to either side (degrees): it never shines up from below */
const MOST_ROUND = 76
/** The farthest a phone's tilt turns it (degrees) */
const MOST_TILT = 72
/** Where the cat's neck is in the logo, from its top (of its height) */
const NECK = 0.38
/** How low the pointer may go before the light only follows it left and right (px, see up) */
const FLOOR = 300
/** The beam at the neck (px): half its full width, then how far its soft edge goes on past that */
const CORE = 60, SOFT = 190
/** What casts a shadow ([data-cast]): how long its shadow is for each px it is from the light, how much softer, and its longest */
const CASTS: Record<string, { k: number; soft: number; most: number }> = {
  logo: { k: 0.09, soft: 0.016, most: 70 },
  slogan: { k: 0.012, soft: 0.006, most: 9 },
  title: { k: 0.03, soft: 0.014, most: 24 },
  intro: { k: 0.014, soft: 0.007, most: 11 },
  note: { k: 0.01, soft: 0.005, most: 8 },
}
/** How dark a shadow is, by how far it is from the light (px): darkest at NEAR, faintest (FAINT of it) at FAR and beyond */
const NEAR = 150, FAR = 900, FAINT = 0.4
/** Where the pointer was last ("x,y"), for the next page (and the next load), until it moves: the light starts there */
const KEPT = 'hubcat.pointer'
/** A phone's tilt (degrees) that turns the light round three quarters of the way (tanh): quick for a little tilt, slowing as it nears the most */
const TILT = 22
const DEG = 180 / Math.PI
/** Up to KNEE degrees round, the light follows the pointer as it is; past it, more and more slowly, never past MOST_ROUND */
const KNEE = 48
const eased = (r: number) => {
  const over = Math.abs(r) - KNEE
  return over <= 0 ? r : Math.sign(r) * (KNEE + (MOST_ROUND - KNEE) * Math.tanh(over / (MOST_ROUND - KNEE)))
}

export function useLight(hero: RefObject<HTMLElement | null>) {
  const scroller = useScroller()
  useEffect(() => {
    const el = hero.current, shade = el?.querySelector<HTMLElement>('.hero-shade')
    if (!el || !shade) return
    const still = matchMedia('(prefers-reduced-motion: reduce)')
    const mouse = matchMedia('(hover: hover) and (pointer: fine)')
    const moves = () => mouse.matches && !still.matches
    // (the pointer: where it is, and where the light follows it to, a little behind; none known: straight above the neck)
    const [kx = -1, ky = -1] = (sessionStorage.getItem(KEPT) || '').split(',').map(Number)
    let to: { x: number; y: number } | null = moves() && kx >= 0 && kx <= innerWidth && ky >= 0 && ky <= innerHeight ? { x: kx, y: ky } : null
    let at = to, round = 0, frame = 0
    const draw = () => {
      frame = 0
      // (everything read first, then written: no layout forced between)
      const box = shade.getBoundingClientRect()
      const logo = el.querySelector<HTMLElement>('[data-cast=logo]')!.getBoundingClientRect()
      const casters = [...el.querySelectorAll<HTMLElement>('[data-cast]')].map((c) => [c.dataset.cast!, c.getBoundingClientRect()] as const)
      if (box.bottom < 0) return  // (scrolled past: nothing to light)
      const nx = logo.left + logo.width / 2, ny = logo.top + logo.height * NECK
      if (!moves() || !to) at = to = moves() ? to : null
      else at = at ? { x: at.x + (to.x - at.x) * 0.2, y: at.y + (to.y - at.y) * 0.2 } : to
      const settled = !at || !to || Math.hypot(to.x - at.x, to.y - at.y) < 0.5
      if (settled) at = to
      // (the way from the neck to the pointer, clockwise from straight up, kept to the top half)
      let turning = false
      // (how far above the neck the pointer is, never less than FLOOR * 0.425 and eased into that: low down, by the neck or below it,
      // only its left and right turn the light, so it never flips over from one side to the other)
      const up = (u: number) => (u + Math.hypot(u, FLOOR)) / 2 + FLOOR * 0.425
      if (at) round = Math.atan2(at.x - nx, up(ny - at.y)) * DEG
      else if (!at && tilt !== null && !still.matches) {
        // (a phone, tilted: the light goes round the way it's tilted; a little tilt already turns it well)
        const want = MOST_TILT * Math.tanh(tilt / TILT)
        round += (want - round) * 0.15
        turning = Math.abs(want - round) > 0.1
        if (!turning) round = want
      } else if (!at) round = 0
      if (at) round = eased(round)
      round = Math.max(-MOST_ROUND, Math.min(MOST_ROUND, round))
      const sin = Math.sin(round / DEG), cos = Math.cos(round / DEG)
      // (out that way to just past the edge of the screen it meets first: the top, or a side)
      const top = (ny + PAST) / cos
      const side = sin > 0 ? (innerWidth + PAST - nx) / sin : sin < 0 ? (nx + PAST) / -sin : Infinity
      const far = Math.max(Math.min(top, side), 160)
      const x = nx + sin * far, y = ny - cos * far
      const s = el.style
      s.setProperty('--lx', `${(x - box.left).toFixed(1)}px`)
      s.setProperty('--ly', `${(y - box.top).toFixed(1)}px`)
      // (the beam, aimed at the neck: as wide there, near or far)
      const core = Math.atan(CORE / far) * DEG
      s.setProperty('--la', `${(round + 180).toFixed(2)}deg`)
      s.setProperty('--lw', `${core.toFixed(2)}deg`)
      s.setProperty('--ls', `${(Math.atan((CORE + SOFT) / far) * DEG - core).toFixed(2)}deg`)
      for (const [name, r] of casters) {
        const cast = CASTS[name]
        if (!cast) continue
        const dx = r.left + r.width / 2 - x, dy = r.top + r.height / 2 - y, gap = Math.hypot(dx, dy) || 1
        const long = Math.min(gap * cast.k, cast.most)
        s.setProperty(`--${name}-x`, `${(dx / gap * long).toFixed(2)}px`)
        s.setProperty(`--${name}-y`, `${(dy / gap * long).toFixed(2)}px`)
        s.setProperty(`--${name}-b`, `${(1 + gap * cast.soft).toFixed(2)}px`)
        const t = Math.min(Math.max((gap - NEAR) / (FAR - NEAR), 0), 1)
        s.setProperty(`--${name}-a`, `${((1 - (1 - FAINT) * t) * 100).toFixed(1)}%`)
      }
      if (!settled || turning) frame = requestAnimationFrame(draw)
    }
    const ask = () => { if (!frame) frame = requestAnimationFrame(draw) }
    let saved = 0
    const pointed = (e: PointerEvent | MouseEvent) => {
      if (('pointerType' in e && e.pointerType !== 'mouse') || !moves()) return
      to = { x: e.clientX, y: e.clientY }; ask()
      clearTimeout(saved); saved = window.setTimeout(() => sessionStorage.setItem(KEPT, `${Math.round(e.clientX)},${Math.round(e.clientY)}`), 200)
    }
    const sized = () => ask()
    // (a phone's tilt, left and right, in degrees: none known (no sensor, or an iPhone, which asks first) leaves the light still)
    let tilt: number | null = null
    // The sensor speaks of the device as it is made (a phone: upright), not of the screen as it's turned: the screen's own left and
    // right (its right edge going down: more) is the device's left and right turned upright, upside down (a tablet, turned round:
    // the other way), or its top and bottom turned on its side (landscape: the top on the left, at 90; on the right, at 270).
    const tilted = (e: DeviceOrientationEvent) => {
      if (e.gamma === null || e.beta === null || moves()) return
      const turned = ((screen.orientation?.angle ?? Number((window as { orientation?: number }).orientation ?? 0)) % 360 + 360) % 360
      tilt = turned === 90 ? e.beta : turned === 180 ? -e.gamma : turned === 270 ? -e.beta : e.gamma
      // (past upright, beta runs on to ±180: kept to the side it leans to)
      if (tilt > 90) tilt = 180 - tilt
      else if (tilt < -90) tilt = -180 - tilt
      ask()
    }
    const on = new AbortController(), opts = { passive: true, signal: on.signal }
    addEventListener('pointermove', pointed, opts)
    // (found without a move: the browser tells what is under a still pointer once the page is drawn)
    addEventListener('pointerover', pointed, opts)
    addEventListener('mouseover', pointed, opts)
    addEventListener('resize', sized, opts)
    addEventListener('deviceorientation', tilted, opts)
    still.addEventListener('change', sized, opts)
    mouse.addEventListener('change', sized, opts)
    scroller.current?.addEventListener('scroll', ask, opts)
    // (what's in it changes size: the fonts come, another language)
    const grown = new ResizeObserver(ask)
    grown.observe(el)
    ask()
    return () => { on.abort(); grown.disconnect(); cancelAnimationFrame(frame); clearTimeout(saved) }
  }, [hero, scroller])
}
