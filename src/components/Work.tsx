import { useEffect, useRef, useState } from 'react'
import './Work.css'

type Project = {
  name: string
  text: string
  tags: string[]
  image: string
}

const projects: Project[] = [
  {
    name: 'Ceramics shop',
    text: 'A storefront for handmade teaware, with filters for glaze, size and availability.',
    tags: ['Online store', 'Product filters'],
    image: 'ceramics',
  },
  {
    name: 'Trail guide',
    text: 'Hikers can compare routes by distance and elevation, then save a trip for later.',
    tags: ['Travel', 'Route planner'],
    image: 'trails',
  },
  {
    name: 'Headphone configurator',
    text: 'A product page where listeners can try different finishes and compare features.',
    tags: ['Product page', 'Configurator'],
    image: 'audio',
  },
  {
    name: 'Interior collection',
    text: 'A room-by-room furniture guide that lets shoppers save pieces to a mood board.',
    tags: ['Online store', 'Lookbook'],
    image: 'interiors',
  },
  {
    name: 'Class bookings',
    text: 'A weekly view of attendance, open seats and waitlists for a community studio.',
    tags: ['Dashboard', 'Scheduling'],
    image: 'bookings',
  },
  {
    name: 'Stock tracker',
    text: 'A warehouse dashboard that flags low stock and groups incoming deliveries.',
    tags: ['Inventory', 'Dashboard'],
    image: 'inventory',
  },
  {
    name: 'Cycling events',
    text: 'A calendar of group rides with route details, pace groups and race registration.',
    tags: ['Events', 'Registration'],
    image: 'cycling',
  },
  {
    name: 'Architecture archive',
    text: 'A gallery of public buildings with floor plans, photography and site notes.',
    tags: ['Portfolio', 'Gallery'],
    image: 'architecture',
  },
  {
    name: 'Audience insights',
    text: 'A reporting tool that helps editors see which stories bring readers back.',
    tags: ['Analytics', 'Dashboard'],
    image: 'audience',
  },
]

function ProjectCard({ project, loadImage = true }: { project: Project; loadImage?: boolean }) {
  const { name, text, tags, image } = project
  return (
    <article className="work-card">
      <div className="work-media">
        {loadImage && <img src={`/projects/${image}.webp`} alt="" />}
      </div>
      <div className="work-body">
        <h3>{name}</h3>
        <p>{text}</p>
        <ul className="work-tags">
          {tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
      </div>
    </article>
  )
}

function Work() {
  const [active, setActive] = useState(0)
  const [playing, setPlaying] = useState(
    () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [showAll, setShowAll] = useState(false)
  const [inView, setInView] = useState(false)
  // Cards shown so far and their neighbours, so images load only when needed.
  const [seen, setSeen] = useState(() => new Set([0, 1]))
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  // True from a touch until the next switch made by the timer or a dot.
  const touched = useRef(false)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.4,
    })
    observer.observe(section)
    return () => observer.disconnect()
  }, [])

  // Only scrolls. The scroll handler then updates the active project, so
  // swipes, dots and the timer all go through the same path.
  function show(index: number) {
    const stage = stageRef.current
    if (!stage) return
    touched.current = false
    const next = index % projects.length
    const smooth =
      Math.abs(next - active) === 1 &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    stage.scrollTo({ left: next * stage.clientWidth, behavior: smooth ? 'smooth' : 'instant' })
  }

  function handleScroll(stage: HTMLElement) {
    // Swiping by hand stops the automatic switching.
    if (touched.current) setPlaying(false)
    const index = Math.round(stage.scrollLeft / stage.clientWidth)
    if (index === active) return
    setActive(index)
    setSeen((old) => new Set([...old, index - 1, index, index + 1]))
  }

  function choose(index: number) {
    setPlaying(false)
    show(index)
  }

  function toggleAll() {
    setShowAll(!showAll)
    setActive(0)
  }

  return (
    <section className="work" id="work" aria-labelledby="work-title" ref={sectionRef}>
      <h2 id="work-title">Selected work</h2>

      {showAll ? (
        <ul className="work-all" id="work-content">
          {projects.map((project) => (
            <li key={project.name}>
              <ProjectCard project={project} />
            </li>
          ))}
        </ul>
      ) : (
        <div className={`work-player${inView ? '' : ' is-offscreen'}`} id="work-content">
          <div
            className="work-stage"
            ref={stageRef}
            role="group"
            aria-label="Projects"
            aria-live={playing ? 'off' : 'polite'}
            onTouchStart={() => {
              touched.current = true
            }}
            onScroll={(event) => handleScroll(event.currentTarget)}
          >
            {projects.map((project, index) => (
              <div
                key={project.name}
                className="work-slide"
                aria-hidden={index !== active}
              >
                <ProjectCard project={project} loadImage={seen.has(index)} />
              </div>
            ))}
          </div>

          <div className="work-controls">
            <div className="work-dots">
              {projects.map(({ name }, index) => (
                <button
                  key={name}
                  type="button"
                  aria-label={`Show ${name}`}
                  aria-current={index === active || undefined}
                  onClick={() => choose(index)}
                >
                  <span className="work-dot">
                    {index === active && (
                      // The filling bar is the timer: when it is full, move on.
                      <i
                        className={playing ? 'is-timing' : undefined}
                        onAnimationEnd={() => show(active + 1)}
                      />
                    )}
                  </span>
                </button>
              ))}
            </div>
            <button
              type="button"
              className="work-pause"
              aria-label={playing ? 'Pause switching' : 'Switch automatically'}
              onClick={() => setPlaying(!playing)}
            >
              <svg viewBox="0 0 12 12" width="12" height="12" fill="currentColor" aria-hidden="true">
                {playing ? <path d="M2 1h3v10H2zM7 1h3v10H7z" /> : <path d="M2.5 1v10l8-5z" />}
              </svg>
            </button>
          </div>
        </div>
      )}

      <button
        type="button"
        className="work-toggle"
        aria-expanded={showAll}
        aria-controls="work-content"
        onClick={toggleAll}
      >
        {showAll ? 'Show less' : `View all ${projects.length} projects`}
      </button>
    </section>
  )
}

export default Work
