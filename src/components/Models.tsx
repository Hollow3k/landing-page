import { FocusArt, GrowthArt, SystemArt } from './ModelArt'
import './Models.css'

const models = [
  {
    name: 'Prototype Sprint',
    text: 'Test one idea with a working demo.',
    timeline: '5 days',
    features: [
      'One core user journey',
      'Clickable mobile and desktop views',
      'Feedback session',
    ],
    Art: FocusArt,
  },
  {
    name: 'Product Launch',
    text: 'Take a storefront or dashboard from sketch to launch.',
    timeline: '4–8 weeks',
    features: [
      'Interface design and development',
      'Responsive component library',
      'Accessibility and browser testing',
    ],
    Art: SystemArt,
    popular: true,
  },
  {
    name: 'Design Partnership',
    text: 'Keep improving the experience as your audience grows.',
    timeline: 'Quarterly',
    features: ['Usage reviews', 'New screens and features', 'Performance checks'],
    Art: GrowthArt,
  },
]

function Models() {
  return (
    <section className="models" id="models" aria-labelledby="models-title">
      <h2 id="models-title">Ways to work together</h2>

      <ul className="models-row">
        {models.map(({ name, text, timeline, features, Art, popular }) => (
          <li key={name} className={`model${popular ? ' model-popular' : ''}`}>
            {popular && <span className="model-badge">Featured</span>}
            <div className="model-stage ascii-panel">
              <Art />
            </div>
            <h3>{name}</h3>
            <p className="model-text">{text}</p>
            <ul className="model-details">
              <li className="model-timeline">
                <span>Timeline</span>
                {timeline}
              </li>
              {features.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
            <a
              className="button button-primary"
              href="#contact"
              aria-label={`Get started: ${name}`}
            >
              Get started
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default Models
