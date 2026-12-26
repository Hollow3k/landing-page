import './Brands.css'

// Fictional wordmarks with original, single-colour symbols.
const brands = [
  {
    name: 'Arclune',
    style: 'serif',
    mark: <path d="M20 2a18 18 0 1 0 18 18A18 18 0 0 1 20 2ZM23 2a15 15 0 0 0 15 15A18 18 0 0 0 23 2Z" />,
  },
  {
    name: 'foldkit',
    style: 'bold',
    mark: <path d="M3 12 20 3l17 9-17 9zm0 5 17 9 17-9v6l-17 9-17-9zm0 11 12 6.4L9 38l-6-3z" />,
  },
  {
    name: 'Veyro',
    style: 'caps',
    mark: <path d="M1 6h9l10 18L30 6h9L20 38Zm13 0h12l-6 11Z" />,
  },
  {
    name: 'Petalry',
    style: 'serif',
    mark: Array.from({ length: 8 }, (_, i) => (
      <ellipse key={i} cx="20" cy="9.5" rx="3.9" ry="9" transform={`rotate(${i * 45} 20 20)`} />
    )),
  },
  {
    name: 'Offtrail',
    style: 'italic',
    mark: <path d="M0 33 17 5h8L8 33zm13 0 14-23 4 7-9 16zm14 0 6.5-11L40 33z" />,
  },
  {
    name: 'humlo',
    style: 'bold',
    mark: [12, 24, 36, 22, 14].map((height, i) => (
      <rect key={i} x={1 + i * 8} y={20 - height / 2} width="6" height={height} rx="3" />
    )),
  },
  {
    name: 'Orbence',
    style: 'caps',
    mark: (
      <g fill="none" stroke="currentColor" strokeWidth="3">
        <circle cx="20" cy="20" r="17" />
        <ellipse cx="20" cy="20" rx="8" ry="17" transform="rotate(40 20 20)" />
        <path d="M7 9 33 31" />
      </g>
    ),
  },
  {
    name: 'Tidemill',
    style: 'serif',
    mark: [0, 9, 18].map((y) => (
      <path key={y} transform={`translate(0 ${y})`} d="M2 8Q11 0 20 7T38 6v6q-9 8-18 1T2 14Z" />
    )),
  },
  {
    name: 'tiltform',
    style: 'bold',
    mark: <path d="M4 4h14v14H4zm18 18h14v14H22zM4 22h14v14H4zM29 1l10 10-10 10-10-10z" />,
  },
]

function BrandRow({ copy = false }: { copy?: boolean }) {
  return (
    <ul className="marquee-row" aria-hidden={copy || undefined}>
      {brands.map(({ name, style, mark }) => (
        <li key={name}>
          <svg viewBox="0 0 40 40" aria-hidden="true">{mark}</svg>
          <span className={`wordmark-${style}`}>{name}</span>
        </li>
      ))}
    </ul>
  )
}

function Brands() {
  return (
    <section className="brands" aria-labelledby="brands-title">
      <h2 id="brands-title">Brands we design for</h2>
      <div className="marquee">
        <div className="marquee-track">
          <BrandRow />
          <BrandRow copy />
        </div>
      </div>
    </section>
  )
}

export default Brands
