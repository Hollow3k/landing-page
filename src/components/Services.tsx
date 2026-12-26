import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import {
  AutomationPreview,
  SoftwarePreview,
  StrategyPreview,
  WebPreview,
} from './ServicePreviews'
import SpotlightCard from './SpotlightCard/SpotlightCard'
import './Services.css'

const services = [
  {
    title: 'Booking Automation',
    description: 'Let guests find a class, reserve a spot and get a reminder in one conversation.',
    Preview: AutomationPreview,
  },
  {
    title: 'Custom Dashboards',
    description: 'Track bookings, stock and sales in one place, with a view for each team.',
    Preview: SoftwarePreview,
  },
  {
    title: 'Document Search',
    description: 'Give staff quick answers to everyday questions, with a link to the source.',
    Preview: StrategyPreview,
  },
  {
    title: 'Interactive Storefronts',
    description: 'Let shoppers turn products around, compare finishes and choose a size.',
    Preview: WebPreview,
  },
]

// Matches the phone styles in Services.css
const phoneQuery = window.matchMedia('(max-width: 679.98px)')

function useIsPhone() {
  return useSyncExternalStore(
    (onChange) => {
      phoneQuery.addEventListener('change', onChange)
      return () => phoneQuery.removeEventListener('change', onChange)
    },
    () => phoneQuery.matches,
  )
}

function Services() {
  const isPhone = useIsPhone()
  const [expanded, setExpanded] = useState<number | null>(0)

  // Closing a card above the tapped one can pull it under the navbar.
  function toggle(index: number, button: HTMLElement) {
    setExpanded(expanded === index ? null : index)
    window.setTimeout(() => {
      const offset = button.getBoundingClientRect().top - 96
      if (offset >= 0) return
      const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      window.scrollBy({ top: offset, behavior: still ? 'instant' : 'smooth' })
    }, 400)
  }

  const fanRef = useRef<HTMLUListElement>(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const fan = fanRef.current
    if (!fan) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setOpen(true)
        observer.disconnect()
      },
      { threshold: 0.3 },
    )
    observer.observe(fan)
    return () => observer.disconnect()
  }, [])

  return (
    <section className="services" id="services" aria-labelledby="services-title">
      <h2 id="services-title">Our services</h2>
      <ul className={`services-fan${open ? ' is-open' : ''}`} ref={fanRef}>
        {services.map(({ title, description, Preview }, index) => (
          <li key={title}>
            <SpotlightCard
              className="service-card"
              theme="light"
              spotlightColor="#ff5716"
              intensity={0.3}
              borderGlow={0.5}
            >
              {isPhone ? (
                <>
                  <h3>
                    <button
                      type="button"
                      className="service-toggle"
                      aria-expanded={expanded === index}
                      aria-controls={`service-panel-${index}`}
                      onClick={(event) => toggle(index, event.currentTarget)}
                    >
                      {title}
                    </button>
                  </h3>
                  <div
                    className="service-panel"
                    id={`service-panel-${index}`}
                    inert={expanded !== index}
                  >
                    <div>
                      <p>{description}</p>
                      <Preview />
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="service-copy">
                    <h3>{title}</h3>
                    <p>{description}</p>
                  </div>
                  <Preview />
                </>
              )}
            </SpotlightCard>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default Services
