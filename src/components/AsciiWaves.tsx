import { useEffect, useRef } from 'react'
import { RAMP } from './asciiScene'

const colours = ['#ff5716', '#ff9854', '#444b5a']
const spacing = 6

export default function AsciiWaves() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let visible = false
    let last = 0

    // Three ribbons travel through the same grid, sharing the hero's characters.
    function paint(ink: CanvasRenderingContext2D, time: number) {
      const { clientWidth: width, clientHeight: height } = ink.canvas
      ink.clearRect(0, 0, width, height)
      const t = time / 1800
      for (let x = spacing / 2; x < width; x += spacing) {
        const u = x / width
        const phase = u * 5 - t
        const centre = 0.48 - 0.24 * u + 0.085 * Math.sin(phase)
        const orange = centre + 0.105 * Math.sin(phase + t * 1.8)
        const gold = centre - 0.13 * Math.cos(phase * 1.25)
        const slate = centre + 0.16 * Math.cos(phase + t * 0.4)

        for (let y = spacing / 2; y < height; y += spacing) {
          const v = y / height
          const wave = Math.abs(v - orange) / 0.11
          const glow = Math.abs(v - gold) / 0.09
          const trace = Math.abs(v - slate) / 0.065
          const distance = Math.min(wave, glow, trace)
          const strength = Math.exp(-distance * distance)
          const shimmer = Math.sin(phase * 3 + v * 31 - t * 2)
          const glyph = Math.round(strength * (RAMP.length - 1.6 + 0.55 * shimmer))
          ink.fillStyle = colours[distance === wave ? 0 : distance === glow ? 1 : 2]
          // Keep the label in the upper left clear throughout the cycle.
          const fade = Math.min(1, v * 4 + u * u)
          ink.globalAlpha = (0.16 + 0.84 * strength) * fade
          ink.fillText(RAMP[glyph], x, y)
        }
      }
    }

    const animate = (time: number) => {
      if (time - last >= 1000 / 30) {
        paint(ctx, time)
        last = time
      }
      frame = requestAnimationFrame(animate)
    }

    const update = () => {
      cancelAnimationFrame(frame)
      if (!visible) return
      const scale = Math.min(window.devicePixelRatio, 2)
      canvas.width = Math.round(canvas.clientWidth * scale)
      canvas.height = Math.round(canvas.clientHeight * scale)
      ctx.scale(scale, scale)
      ctx.font = '600 8.5px ui-monospace, Menlo, Consolas, monospace'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      paint(ctx, reduced.matches ? 0 : performance.now())
      if (!reduced.matches) frame = requestAnimationFrame(animate)
    }

    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      update()
    })
    const resize = new ResizeObserver(update)
    visibility.observe(canvas)
    resize.observe(canvas)
    reduced.addEventListener('change', update)
    return () => {
      cancelAnimationFrame(frame)
      visibility.disconnect()
      resize.disconnect()
      reduced.removeEventListener('change', update)
    }
  }, [])

  return <canvas className="bento-waves" ref={ref} aria-hidden="true" />
}
