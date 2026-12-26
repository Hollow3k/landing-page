import { useEffect, useRef } from 'react'
// Built into the script (35 KB), so no separate request can fail and leave the
// hero empty.
import paintingUrl from '../assets/hero-mountains.webp?inline'
import { buildScene, RAMP, type Scene } from './asciiScene'
import { buildSunset } from './asciiSunset'

/** What the characters turn into under the pointer. */
const CODE = '{}[]<>/\\01$&;?'
/** Under the pointer, part of the code is orange and the rest stays slate. */
const COLOURS = ['#ff5716', '#1d2535']
const ORANGE_SHARE = 0.45

/** How far the closest ground shifts as the pointer crosses the landscape, in px. */
const PARALLAX = 14
/** How far characters rise towards the viewer under the pointer, in px. */
const LIFT = 12
const SWAP_EVERY = 110
const FADE_TIME = 420
/** The resting landscape is cached in layers, split by distance. */
const BANDS = 8

type Band = { picture: HTMLCanvasElement; top: number; pull: number }

function AsciiLandscape({ variant }: { variant: 'mountains' | 'sunset' }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const surface = variant === 'mountains' ? canvas?.parentElement : canvas
    const context = canvas?.getContext('2d')
    if (!canvas || !surface || !context) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const atlas = document.createElement('canvas')
    let scene: Scene | undefined
    let heat = new Float32Array(0)
    let bands: Band[] = []
    let cellWidth = 0
    let cellHeight = 0
    let width = 0
    let height = 0
    let ratio = 1
    let tile = 0
    let radius = 0
    let frame = 0
    let previous = 0
    let inside = false
    const pointer = { x: 0, y: 0 }
    const target = { x: 0, y: 0 }
    const shift = { x: 0, y: 0 }

    /** The code characters, drawn once so a frame only copies pixels. */
    const drawAtlas = (fontSize: number) => {
      tile = Math.ceil(fontSize * 1.6 * ratio)
      atlas.width = tile * CODE.length
      atlas.height = tile * COLOURS.length
      const ink = atlas.getContext('2d')
      if (!ink) return
      setFont(ink, fontSize)
      COLOURS.forEach((colour, row) => {
        ink.fillStyle = colour
        for (let i = 0; i < CODE.length; i++) {
          ink.fillText(CODE[i], (i + 0.5) * tile, (row + 0.5) * tile)
        }
      })
    }

    const setFont = (ink: CanvasRenderingContext2D, fontSize: number) => {
      ink.font = `600 ${fontSize * ratio}px ui-monospace, Menlo, Consolas, monospace`
      ink.textAlign = 'center'
      ink.textBaseline = 'middle'
    }

    const bandOf = (near: number) => Math.min(BANDS - 1, Math.floor(near * BANDS))

    /** Paints the resting characters once. Frames then only slide the bands. */
    const drawBands = (cells: Scene, fontSize: number) => {
      bands = Array.from({ length: BANDS }, (_, index) => {
        let top = height
        let bottom = 0
        for (let i = 0; i < cells.count; i++) {
          if (bandOf(cells.near[i]) !== index) continue
          top = Math.min(top, cells.y[i] - cellHeight)
          bottom = Math.max(bottom, cells.y[i] + cellHeight)
        }
        top = Math.floor(top * ratio)
        const picture = document.createElement('canvas')
        picture.width = Math.round((width + PARALLAX * 2) * ratio)
        picture.height = Math.max(1, Math.ceil(bottom * ratio) - top)
        const ink = picture.getContext('2d')
        if (ink) setFont(ink, fontSize)
        for (let i = 0; ink && i < cells.count; i++) {
          if (bandOf(cells.near[i]) !== index) continue
          ink.globalAlpha = cells.ink[i]
          ink.fillStyle = `#${cells.colour[i].toString(16).padStart(6, '0')}`
          ink.fillText(
            RAMP[cells.glyph[i]],
            (cells.x[i] + PARALLAX) * ratio,
            cells.y[i] * ratio - top,
          )
        }
        return { picture, top, pull: (index + 0.5) / BANDS }
      })
    }

    const draw = (time: number) => {
      if (!scene) return
      const { seed: seeds } = scene
      context.globalAlpha = 1
      context.clearRect(0, 0, canvas.width, canvas.height)
      for (const { picture, top, pull } of bands) {
        context.drawImage(
          picture,
          (shift.x * pull - PARALLAX) * ratio,
          top + shift.y * pull * ratio,
        )
      }

      const tick = reducedMotion.matches ? 0 : Math.floor(time / SWAP_EVERY)
      const lift = reducedMotion.matches ? 0 : LIFT
      // Uneven threshold per block, so the edge crumbles instead of forming a disc.
      const isHot = (i: number) => heat[i] > 0.06 + seeds[i] / 440

      // Swap those cells for their plain colour, so the terrain keeps its shading
      // behind the code. All of them first, so none covers a lifted neighbour.
      for (let i = 0; i < scene.count; i++) {
        if (heat[i] === 0 || !isHot(i)) continue
        const { pull } = bands[bandOf(scene.near[i])]
        const left = Math.round((scene.x[i] + shift.x * pull - cellWidth / 2) * ratio)
        const top = Math.round((scene.y[i] + shift.y * pull - cellHeight / 2) * ratio)
        const right = Math.round((scene.x[i] + shift.x * pull + cellWidth / 2) * ratio)
        const bottom = Math.round((scene.y[i] + shift.y * pull + cellHeight / 2) * ratio)
        context.clearRect(left, top, right - left, bottom - top)
        context.globalAlpha = Math.max(0, scene.ink[i] - 0.4) * 0.6
        context.fillStyle = `#${scene.colour[i].toString(16).padStart(6, '0')}`
        context.fillRect(left, top, right - left, bottom - top)
      }

      context.globalAlpha = 1
      // The soft colour goes behind the characters, and shows under lifted ones.
      context.globalCompositeOperation = 'destination-over'
      context.drawImage(
        scene.wash,
        (scene.left + shift.x * 0.3) * ratio,
        shift.y * 0.3 * ratio,
        scene.washWidth * ratio,
        scene.washHeight * ratio,
      )
      context.globalCompositeOperation = 'source-over'

      for (let i = 0; i < scene.count; i++) {
        const warmth = heat[i]
        if (warmth === 0 || !scene.lead[i] || !isHot(i)) continue
        const near = scene.near[i]
        const seed = seeds[i]
        const row = ((seed * 31) % 256) / 256 < ORANGE_SHARE ? 0 : 1
        const { pull } = bands[bandOf(near)]
        // Each cell swaps on its own beat, so the change shimmers.
        const glyph = (seed + Math.floor((tick + (seed % 5)) / 2) * 5) % CODE.length
        const size = tile * (1 + warmth * 0.25)
        const x = (scene.x[i] + shift.x * pull) * ratio - size / 2
        const y =
          (scene.y[i] + shift.y * pull - warmth * lift * (0.35 + near)) * ratio - size / 2
        context.globalAlpha = row ? scene.ink[i] : Math.min(1, 0.55 + warmth * 0.6)
        context.drawImage(atlas, glyph * tile, row * tile, tile, tile, x, y, size, size)
      }
    }

    /** Runs only while the pointer is over the landscape or its trail is fading. */
    const animate = (time: number) => {
      const elapsed = Math.min(64, time - previous)
      previous = time
      const cooling = Math.exp((-elapsed / FADE_TIME) * 3)
      const easing = 1 - Math.exp(-elapsed / 180)
      let warmest = 0

      if (scene) {
        for (let i = 0; i < scene.count; i++) {
          let warmth = heat[i] * cooling
          if (inside) {
            const dx = scene.x[i] - pointer.x
            const dy = scene.y[i] - pointer.y
            const distance = (dx * dx + dy * dy) / (radius * radius)
            if (distance < 1) warmth = Math.max(warmth, (1 - distance) * (1 - distance))
          }
          heat[i] = warmth < 0.01 ? 0 : warmth
          if (heat[i] > warmest) warmest = heat[i]
        }
      }

      shift.x += (target.x - shift.x) * easing
      shift.y += (target.y - shift.y) * easing
      const settled = Math.abs(target.x - shift.x) + Math.abs(target.y - shift.y) < 0.05
      if (settled) {
        shift.x = target.x
        shift.y = target.y
      }
      draw(time)
      frame = inside || warmest > 0 || !settled ? requestAnimationFrame(animate) : 0
    }

    const wake = () => {
      if (frame) return
      previous = performance.now()
      frame = requestAnimationFrame(animate)
    }

    const onMove = (event: PointerEvent) => {
      if (!scene) return
      const bounds = canvas.getBoundingClientRect()
      pointer.x = event.clientX - bounds.left
      pointer.y = event.clientY - bounds.top
      inside = true
      if (!reducedMotion.matches) {
        target.x = (0.5 - pointer.x / width) * 2 * PARALLAX
        target.y = (0.5 - pointer.y / height) * PARALLAX
      }
      wake()
    }

    const onLeave = () => {
      inside = false
      target.x = 0
      target.y = 0
      wake()
    }

    const resize = () => {
      if (canvas.clientWidth === width && canvas.clientHeight === height) return
      width = canvas.clientWidth
      height = canvas.clientHeight
      if (!width || !height) return
      ratio = Math.min(2, window.devicePixelRatio || 1)
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      const small = width <= 720
      radius = small ? 80 : 130
      const fontSize = small ? 6.5 : 8.5
      cellWidth = small ? 4.5 : 6
      cellHeight = small ? 5 : 6.5
      drawAtlas(small ? 9 : 12)
      scene = painting
        ? buildScene(painting, width, height, cellWidth, cellHeight)
        : buildSunset(width, height, cellWidth, cellHeight)
      drawBands(scene, fontSize)
      heat = new Float32Array(scene.count)
      draw(0)
    }

    const observer = new ResizeObserver(resize)
    const painting = variant === 'mountains' ? new Image() : null
    let visibility: IntersectionObserver | undefined
    if (painting) {
      painting.onload = () => {
        observer.observe(canvas)
        canvas.classList.add('is-in')
      }
      painting.src = paintingUrl
    } else {
      // Leave the footer out of the initial render until it approaches the viewport.
      visibility = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return
        observer.observe(canvas)
        visibility?.disconnect()
      }, { rootMargin: '400px' })
      visibility.observe(canvas)
    }
    surface.addEventListener('pointermove', onMove)
    surface.addEventListener('pointerdown', onMove)
    surface.addEventListener('pointerleave', onLeave)
    surface.addEventListener('pointercancel', onLeave)

    return () => {
      if (painting) painting.onload = null
      visibility?.disconnect()
      cancelAnimationFrame(frame)
      observer.disconnect()
      surface.removeEventListener('pointermove', onMove)
      surface.removeEventListener('pointerdown', onMove)
      surface.removeEventListener('pointerleave', onLeave)
      surface.removeEventListener('pointercancel', onLeave)
    }
  }, [variant])

  const className = variant === 'mountains' ? 'hero-mountains' : 'footer-art'
  return <canvas ref={canvasRef} className={className} aria-hidden="true" />
}

export default AsciiLandscape
