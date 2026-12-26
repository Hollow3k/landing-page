import './WhyUs.css'

function WhyUs() {
  return (
    <section className="why" id="why-us" aria-labelledby="why-title">
      <h2 id="why-title">Why choose us</h2>

      <ul className="bento">
        <li className="bento-speed">
          <div className="sprint-days ascii-panel" aria-hidden="true">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((day) => <span key={day}>{day}</span>)}
          </div>
          <h3>Try a prototype in five days</h3>
          <p>
            Walk through a real task on your phone or laptop while the design is still easy to change.
          </p>
        </li>

        <li className="bento-price">
          <div className="milestones" aria-hidden="true">
            <span>Design</span>
            <span>Build</span>
            <span>Review</span>
          </div>
          <h3>Clear milestones</h3>
          <p>Review each screen as it takes shape.</p>
        </li>

        <li className="bento-saved">
          <div className="step-chart" aria-hidden="true">
            <i /><i /><i /><i /><i />
          </div>
          <h3>
            <span className="bento-figure">40%</span> fewer steps in our sample booking flow
          </h3>
        </li>

        <li className="bento-roi">
          <div className="support-calendar ascii-panel" aria-hidden="true">
            <div>
              {Array.from({ length: 14 }, (_, i) => <span key={i}>{i + 1}</span>)}
            </div>
          </div>
          <h3>
            <span className="bento-figure">2 weeks</span> of launch support
          </h3>
          <p>We check how visitors use the site and fix issues as they come up.</p>
        </li>

        <li className="bento-result">
          <p className="bento-label">Sample project</p>
          <div className="booking-steps" aria-hidden="true">
            <span>Date</span>
            <span>Seats</span>
            <span>Pay</span>
          </div>
          <h3>
            Class sign-up went from <s>5 steps</s> to <strong>3 steps</strong>
          </h3>
          <p>One screen for dates, seats and payment</p>
        </li>

        <li className="bento-own">
          <div className="bento-work ascii-panel" aria-hidden="true">
            {['ceramics', 'interiors', 'audio'].map((image) => (
              <img
                key={image}
                src={`/projects/${image}.webp`}
                alt=""
                width={960}
                height={600}
                loading="lazy"
              />
            ))}
          </div>
          <h3>A toolkit for your next release</h3>
          <p>
            Reuse the same buttons, forms and layouts when you add a new product or open another class.
          </p>
        </li>
      </ul>
    </section>
  )
}

export default WhyUs
