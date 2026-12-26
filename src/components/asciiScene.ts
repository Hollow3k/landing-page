/** A landscape represented by a grid of characters, one per cell. */
export type Scene = {
  /** Cell centres, in CSS pixels. */
  x: Float32Array
  y: Float32Array
  /** Index into RAMP, light to dense. */
  glyph: Uint8Array
  /** Character colour, as 0xRRGGBB. */
  colour: Uint32Array
  /** Character strength, 0 to 1. */
  ink: Float32Array
  /** 1 for the cells that carry a code character on hover: every other one, so
      the larger characters have room. */
  lead: Uint8Array
  /** A random number from 0 to 255, shared by each block of four cells. */
  seed: Uint8Array
  /** How close the cell feels: 1 for the front, 0 for the horizon. */
  near: Float32Array
  count: number
  /** One pixel per cell: the soft colour behind the characters. */
  wash: HTMLCanvasElement
  /** Where the wash goes, in CSS pixels. */
  left: number
  washWidth: number
  washHeight: number
}

export const RAMP = '.:+xo%#@'

/** Spare columns on each side, so shifting never uncovers an edge. */
export const SPARE = 4

export const clamp = (value: number) => Math.min(1, Math.max(0, value))

const read = (columns: number, rows: number, paint: (ink: CanvasRenderingContext2D) => void) => {
  const canvas = document.createElement('canvas')
  canvas.width = columns
  canvas.height = rows
  const ink = canvas.getContext('2d', { willReadFrequently: true })!
  ink.imageSmoothingQuality = 'high'
  ink.fillStyle = '#fafafa'
  ink.fillRect(0, 0, columns, rows)
  paint(ink)
  return { canvas, ink, pixels: ink.getImageData(0, 0, columns, rows) }
}

const darkness = (r: number, g: number, b: number) =>
  clamp((0.925 - (0.299 * r + 0.587 * g + 0.114 * b) / 255) / 0.62)

export function createScene(wash: HTMLCanvasElement, cellWidth: number, cellHeight: number): Scene {
  const { width: columns, height: rows } = wash
  const left = -SPARE * cellWidth
  const size = columns * rows
  return {
    x: new Float32Array(size),
    y: new Float32Array(size),
    glyph: new Uint8Array(size),
    colour: new Uint32Array(size),
    ink: new Float32Array(size),
    lead: new Uint8Array(size),
    seed: new Uint8Array(size),
    near: new Float32Array(size),
    count: 0,
    wash,
    left,
    washWidth: columns * cellWidth,
    washHeight: rows * cellHeight,
  }
}

/** Adjacent pairs share a seed so larger hover characters replace 2x2 tiles. */
export function addCell(
  scene: Scene, column: number, row: number, strength: number, colour: number, opacity: number,
) {
  const cellWidth = scene.washWidth / scene.wash.width
  const cellHeight = scene.washHeight / scene.wash.height
  const i = scene.count++
  scene.x[i] = scene.left + (column + 0.5) * cellWidth
  scene.y[i] = (row + 0.5) * cellHeight
  scene.glyph[i] = Math.min(RAMP.length - 1, Math.floor(Math.pow(strength, 0.8) * RAMP.length))
  scene.colour[i] = colour
  scene.ink[i] = opacity
  scene.lead[i] = column % 2 === 0 && row % 2 === 0 ? 1 : 0
  const mixed = Math.imul((column >> 1) * 7919 + (row >> 1) * 104729 + 17, 1274126177)
  scene.seed[i] = (mixed ^ (mixed >>> 15)) >>> 8
  return i
}

export function buildScene(
  painting: HTMLImageElement,
  width: number,
  height: number,
  cellWidth: number,
  cellHeight: number,
): Scene {
  const columns = Math.ceil(width / cellWidth) + SPARE * 2
  const rows = Math.ceil(height / cellHeight)
  const left = -SPARE * cellWidth

  // Wide screens fill the hero. Narrow ones squeeze the painting sideways, so
  // the peaks on both sides stay in view and clear of the text.
  const ratio = painting.naturalWidth / painting.naturalHeight
  const narrow = width <= 720
  const paintedWidth = narrow ? width * 1.25 : Math.max(width, height * ratio)
  const paintedHeight = narrow ? Math.min(width * 1.16, height * 0.68) : paintedWidth / ratio
  const paint = (ink: CanvasRenderingContext2D) => {
    const scaleX = ink.canvas.width / (columns * cellWidth)
    const scaleY = ink.canvas.height / (rows * cellHeight)
    ink.drawImage(
      painting,
      ((width - paintedWidth) / 2 - left) * scaleX,
      (height - paintedHeight) * scaleY,
      paintedWidth * scaleX,
      paintedHeight * scaleY,
    )
  }

  const { canvas: wash, ink: washInk, pixels } = read(columns, rows, paint)
  // A heavily blurred copy tells rock from cloud without speckle.
  const small = read(Math.ceil(columns / 9), Math.ceil(rows / 9), paint).canvas
  const blur = read(columns, rows, (ink) => ink.drawImage(small, 0, 0, columns, rows)).pixels.data

  const scene = createScene(wash, cellWidth, cellHeight)

  const { data } = pixels
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const p = (row * columns + column) * 4
      const r = data[p]
      const g = data[p + 1]
      const b = data[p + 2]
      const dark = darkness(r, g, b)
      const warm = clamp((r - b - 30) / 62)

      // Richer than the painting, since the paper shows between characters.
      const grey = (r + g + b) / 3
      const boost = 1.5 + warm * 0.9
      const rich = (value: number, sunset: number, slate: number) => {
        const deep = (grey + (value - grey) * boost) * (0.7 + warm * 0.24) + slate * (1 - warm)
        // Sunlit parts lean to the brand orange rather than yellow or brown.
        return Math.round(Math.min(255, Math.max(0, deep + (sunset - deep) * warm * 0.62)))
      }
      const red = rich(r, 252, -7)
      const green = rich(g, 118, -1)
      const blue = rich(b, 70, 13)

      data[p] = red
      data[p + 1] = green
      data[p + 2] = blue
      data[p + 3] = Math.round(255 * clamp(dark * 0.34 + warm * 0.05))

      const strength = clamp(dark + warm * 0.28)
      if (strength < 0.035) continue

      const rock = darkness(blur[p], blur[p + 1], blur[p + 2])
      const side = Math.abs((column + 0.5) / columns - 0.5) * 2
      const low = (row + 0.5) / rows

      const colour = (red << 16) | (green << 8) | blue
      const i = addCell(scene, column, row, strength, colour, clamp(0.4 + strength * 0.9))
      scene.near[i] = clamp(side * 0.35 + rock * 0.5 + Math.max(0, low - 0.6) * 0.8)
    }
  }
  washInk.putImageData(pixels, 0, 0)
  return scene
}
