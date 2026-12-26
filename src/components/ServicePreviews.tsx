/* Decorative product scenes shown inside the service cards. */

export function AutomationPreview() {
  return (
    <div className="preview ascii-panel preview-chat" aria-hidden="true">
      <span className="bubble bubble-in">Any classes on Friday?</span>
      <span className="bubble bubble-out">Yes. How many seats?</span>
      <span className="bubble bubble-in">Two, please</span>
      <span className="preview-status">Seats reserved</span>
    </div>
  )
}

const bars = [
  { day: 'M', height: 35 },
  { day: 'T', height: 52 },
  { day: 'W', height: 47 },
  { day: 'T', height: 68 },
  { day: 'F', height: 82 },
]

export function SoftwarePreview() {
  return (
    <div className="preview ascii-panel preview-dashboard" aria-hidden="true">
      <div className="dashboard">
        <div className="dashboard-head">
          <span>Bookings</span>
          <span>Last week</span>
        </div>
        <div className="dashboard-bars">
          {bars.map(({ day, height }, i) => (
            <div className="dashboard-bar" key={i}>
              <i style={{ height: `${height}%` }} />
              <span>{day}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/** A question answered from a line in a sample guide. */
export function StrategyPreview() {
  return (
    <div className="preview ascii-panel preview-ask" aria-hidden="true">
      <div className="ask-bar">
        When can I book a class?
        <i />
      </div>
      <div className="ask-result">
        <div className="ask-page">
          <span>class-guide.pdf</span>
          <i />
          <i />
          <mark>14 days ahead</mark>
          <i />
          <i />
          <i />
        </div>
        <div className="ask-answer">
          <strong>14 days</strong>
          <span>From the class guide</span>
        </div>
      </div>
    </div>
  )
}

const faces = ['front', 'back', 'left', 'right', 'top', 'bottom']

/** A landing page with a 3D product that turns when the card is hovered. */
export function WebPreview() {
  return (
    <div className="preview ascii-panel preview-web" aria-hidden="true">
      <div className="browser">
        <div className="browser-bar">
          <i />
          <i />
          <i />
          <span>example.com</span>
        </div>
        <div className="browser-hero">
          <div>
            <strong>Take a closer look.</strong>
            <span className="browser-cta">View details</span>
          </div>
          <div className="browser-stage">
            <div className="cube">
              {faces.map((face) => (
                <i className={`cube-${face}`} key={face} />
              ))}
            </div>
          </div>
        </div>
        <div className="browser-tiles">
          <i />
          <i />
          <i />
        </div>
      </div>
    </div>
  )
}
