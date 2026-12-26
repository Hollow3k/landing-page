// Drawings for the engagement model cards. The same blocks tell one story: fix
// one part, build the whole system, then keep adding to it. All share one
// 240 x 180 canvas.

type Colors = { side: string; from: string; to: string }

const deep: Colors = { side: '#5c1a04', from: '#a33307', to: '#7a2305' }
const orange: Colors = { side: '#b93204', from: '#ff7a3f', to: '#f04a0b' }
const peach: Colors = { side: '#ff9c6b', from: '#fff1e8', to: '#ffc7a8' }
const grey: Colors = { side: '#d3cac5', from: '#ffffff', to: '#ebe5e2' }

type BlockProps = {
  id: string
  x?: number
  y: number
  /** Half the width of the top face, before its rounded edge. */
  size?: number
  colors: Colors
  className?: string
}

/** A rounded block seen from above, with (x, y) at the centre of its top face. */
function Block({ id, x = 120, y, size = 64, colors, className }: BlockProps) {
  const half = size * 0.47
  const round = size > 40 ? 14 : 8
  return (
    <g className={className} strokeLinejoin="round" strokeWidth={round}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={colors.from} />
          <stop offset="1" stopColor={colors.to} />
        </linearGradient>
      </defs>
      {/* The outline of the top face swept down by the block's thickness. */}
      <path
        d={`M${x - size} ${y}L${x} ${y - half} ${x + size} ${y}v10L${x} ${y + half + 10} ${x - size} ${y + 10}Z`}
        fill={colors.side}
        stroke={colors.side}
      />
      <path
        d={`M${x - size} ${y}L${x} ${y - half} ${x + size} ${y} ${x} ${y + half}Z`}
        fill={`url(#${id})`}
        stroke={`url(#${id})`}
      />
    </g>
  )
}

function Shadow({ id, y, rx }: { id: string; y: number; rx: number }) {
  return (
    <>
      <defs>
        <radialGradient id={id}>
          <stop offset="0" stopColor="#8a2c06" stopOpacity="0.5" />
          <stop offset="1" stopColor="#8a2c06" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="120" cy={y} rx={rx} ry={rx / 7} fill={`url(#${id})`} />
    </>
  )
}

// The grid's cells from back to front, without the empty one in the middle.
const cells = [-1, 0, 1]
  .flatMap((row) => [-1, 0, 1].map((column) => ({ row, column })))
  .filter(({ row, column }) => row !== 0 || column !== 0)
  .sort((a, b) => a.row + a.column - (b.row + b.column))

/** One orange block dropping into the gap in a grey grid: a single fix. */
export function FocusArt() {
  return (
    <svg className="model-art" viewBox="0 0 240 180" aria-hidden="true">
      <Shadow id="focus-shadow" y={158} rx={92} />
      <path
        d="M98 118 120 107.7 142 118 120 128.3Z"
        fill="#ffb896"
        stroke="#ffb896"
        strokeWidth="8"
        strokeLinejoin="round"
      />
      {cells.map(({ row, column }) => (
        <Block
          key={`${row}${column}`}
          id={`focus-${row}${column}`}
          x={120 + (column - row) * 29}
          y={118 + (column + row) * 13.6}
          size={22}
          colors={grey}
        />
      ))}
      <path className="art-guide" d="M95 70v46M145 70v46" />
      <Block id="focus-main" className="art-drop" y={56} size={22} colors={orange} />
    </svg>
  )
}

/** Three layers that belong together: a full system. */
export function SystemArt() {
  return (
    <svg className="model-art" viewBox="0 0 240 180" aria-hidden="true">
      <Shadow id="system-shadow" y={164} rx={92} />
      <Block id="system-1" className="art-low" y={118} colors={deep} />
      <Block id="system-2" y={86} colors={orange} />
      <Block id="system-3" className="art-high" y={54} colors={peach} />
    </svg>
  )
}

/** The same system with a new layer arriving on top: steady improvement. */
export function GrowthArt() {
  return (
    <svg className="model-art" viewBox="0 0 240 180" aria-hidden="true">
      <Shadow id="growth-shadow" y={168} rx={92} />
      <Block id="growth-1" y={126} colors={deep} />
      <Block id="growth-2" y={107} colors={orange} />
      <Block id="growth-3" y={88} colors={peach} />
      <Block id="growth-4" className="art-add" y={40} colors={orange} />
      <path className="art-arrow" d="M216 112V58m-10 10 10-10 10 10" />
    </svg>
  )
}
