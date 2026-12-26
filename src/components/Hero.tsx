import { useEffect, useState, type CSSProperties } from 'react'
import AsciiLandscape from './AsciiLandscape'

const lines = ['We build tools for', 'the way you work.']

/** True once the font can be drawn. Never waits longer than three seconds. */
function useHeroReady() {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const reveal = () => setReady(true)
    document.fonts.load('500 1em "Inter Tight Variable"').then(reveal, reveal)

    const fallback = window.setTimeout(reveal, 3000)
    return () => window.clearTimeout(fallback)
  }, [])

  return ready
}

const delay = (ms: number) => ({ '--reveal-delay': `${ms}ms` }) as CSSProperties

function Hero() {
  const reveal = useHeroReady() ? 'reveal is-in' : 'reveal'

  return (
    <section className="hero" id="home">
      <AsciiLandscape variant="mountains" />
      <div className="hero-content">
        <h1>
          {lines.map((line, index) => (
            <span key={line} className={reveal} style={delay(200 + index * 100)}>
              {line}{' '}
            </span>
          ))}
        </h1>
        <p className={reveal} style={delay(400)}>
          We design storefronts, dashboards and booking tools that make everyday tasks easier for your team and your customers.
        </p>
        <div className={`hero-actions ${reveal}`} style={delay(560)}>
          <a className="button button-primary" href="#contact">
            Get started
          </a>
          <a className="button button-secondary" href="#work">
            Explore work
          </a>
        </div>
      </div>
    </section>
  )
}

export default Hero
