import { addCell, clamp, createScene, SPARE } from './asciiScene'

function mix(from: number, to: number, t: number) {
  const channel = (shift: number) =>
    Math.round(((from >> shift) & 255) * (1 - t) + ((to >> shift) & 255) * t)
  return (channel(16) << 16) | (channel(8) << 8) | channel(0)
}

const hill = (x: number, centre: number, spread: number) =>
  Math.exp(-(((x - centre) / spread) ** 2))

// Overlapping ridges, from the hazy horizon to the foreground.
function ridges(x: number) {
  return [
    0.53 + 0.022 * Math.sin(16 * x) + 0.008 * Math.sin(36 * x),
    0.66 - 0.25 * hill(x, 0.04, 0.24) - 0.19 * hill(x, 0.84, 0.23),
    0.76 - 0.2 * hill(x, 0.23, 0.21) - 0.35 * hill(x, 1.06, 0.22),
    0.89 - 0.26 * hill(x, 0, 0.18) - 0.24 * hill(x, 0.7, 0.25),
    1.03 - 0.24 * hill(x, 0.31, 0.31) - 0.34 * hill(x, 1, 0.22),
    1.12 - 0.23 * hill(x, 0.6, 0.29) - 0.26 * hill(x, -0.1, 0.23),
  ]
}

export function buildSunset(width: number, height: number, cellWidth: number, cellHeight: number) {
  const wash = document.createElement('canvas')
  wash.width = Math.ceil(width / cellWidth) + SPARE * 2
  // Extend the sand past the bottom edge for the vertical parallax.
  wash.height = Math.ceil(height / cellHeight) + 2
  const scene = createScene(wash, cellWidth, cellHeight)
  const context = wash.getContext('2d')!
  const pixels = context.createImageData(wash.width, wash.height)
  const { data } = pixels
  const radius = height * 0.235

  for (let column = 0; column < wash.width; column++) {
    const x = (scene.left + (column + 0.5) * cellWidth) / width
    const dx = ((x - 0.5) * width) / radius
    const crests = ridges(x)
    // Sample both sides of each crest. The sun lights a broad stretch of sand
    // beneath it, so the shading crosses the centre without a vertical edge.
    const step = cellWidth / width
    const left = ridges(x - step)
    const lighting = ridges(x + step).map((right, i) => {
      const slope = (right - left[i]) / (2 * step)
      const toSun = 0.5 - x
      const spread = 0.12 + (crests[i] - 0.44) * 0.2
      return slope * toSun / Math.hypot(toSun, spread)
    })
    for (let row = 0; row < wash.height; row++) {
      const y = ((row + 0.5) * cellHeight) / height
      const dy = ((y - 0.44) * height) / radius
      const distance = Math.hypot(dx, dy)
      const layer = crests.findLastIndex((crest) => y >= crest)
      let colour: number, strength: number, opacity: number, tint: number
      let near = 0

      if (layer >= 0) {
        // A bright, narrow rim gives way to shadow on the lee side of each dune.
        const depth = y - crests[layer]
        const facing = lighting[layer]
        const rim = Math.exp(-depth * 39)
        const ripple = Math.sin(160 * depth + 9 * Math.sin(12 * x)) * 0.022
        near = (layer + 1) / crests.length
        const shade = clamp(0.21 + near * 0.42 - facing * 0.23 + depth * 1.6 - rim * 0.55 + ripple)
        const sand = mix(0xffb240, 0xe65012, shade)
        colour = mix(sand, 0x212438, shade * near ** 1.7)
        strength = clamp(0.12 + 0.75 * shade + near * 0.12)
        opacity = 0.5 + near * 0.5
        tint = 0.14 + 0.24 * near
      } else if (distance <= 1) {
        const sunset = clamp((dy + 1) * 0.78)
        colour = mix(0xff9d16, 0xf03a04, sunset)
        strength = 0.45 + sunset * 0.52
        opacity = 1
        tint = 0.42
      } else {
        // A halo of sparse dots dissolves into the page above the sun.
        const glow = Math.exp((1 - distance) * 1.4) * clamp(y * 4)
        const haze = clamp((y - 0.23) * 3) * 0.36
        colour = 0xff8c34
        strength = glow * 0.27 + haze * 0.28
        opacity = glow * 0.57 + haze
        tint = glow * 0.12 + haze * 0.2
      }

      const p = (row * wash.width + column) * 4
      data[p] = colour >> 16
      data[p + 1] = (colour >> 8) & 255
      data[p + 2] = colour & 255
      data[p + 3] = Math.round(tint * 255)
      if (opacity < 0.05) continue
      const i = addCell(scene, column, row, strength, colour, opacity)
      scene.near[i] = near
    }
  }
  context.putImageData(pixels, 0, 0)
  return scene
}
