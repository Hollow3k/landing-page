import type { ReactNode } from 'react'
import './Faq.css'

const timelines = [
  { size: 'Interactive prototype', time: '5 days' },
  { size: 'Online store', time: '4–6 weeks' },
  { size: 'Team dashboard', time: '6–8 weeks' },
]

const questions: { question: string; answer: ReactNode }[] = [
  {
    question: 'What kinds of projects do you take on?',
    answer: (
      <p>
        We build online stores, booking tools and dashboards. A project might start with a
        single screen, like a class calendar, or cover the whole journey from browsing to checkout.
      </p>
    ),
  },
  {
    question: 'Can we try an idea before committing to a full build?',
    answer: (
      <p>
        Yes. In a prototype sprint we pick one task, build a clickable version and watch people
        try it. You can use their feedback to decide what to build next.
      </p>
    ),
  },
  {
    question: 'Can you work with our existing design system?',
    answer: (
      <p>
        We start with your current components, typography and spacing. When a screen needs a new
        pattern, we document it alongside the ones your team already uses.
      </p>
    ),
  },
  {
    question: 'How much time should we set aside?',
    answer: (
      <>
        <dl>
          {timelines.map(({ size, time }) => (
            <div key={size}>
              <dt>{size}</dt>
              <dd>{time}</dd>
            </div>
          ))}
        </dl>
        <p>
          These estimates assume your content is ready. We agree on review dates and a launch
          window before development begins.
        </p>
      </>
    ),
  },
  {
    question: 'What do we get at handover?',
    answer: (
      <p>
        You get the source files, a component guide and setup instructions. We walk through a
        typical update together so your team can make the next one independently.
      </p>
    ),
  },
]

function Faq() {
  return (
    <section className="faq" id="faq" aria-labelledby="faq-title">
      <h2 id="faq-title">
        Common questions. <span>Quick answers.</span>
      </h2>

      <div className="faq-list">
        {questions.map(({ question, answer }, index) => (
          // The shared name lets the browser keep only one open at a time.
          <details key={question} name="faq" open={index === 0}>
            <summary>{question}</summary>
            <div className="faq-answer">{answer}</div>
          </details>
        ))}
      </div>
    </section>
  )
}

export default Faq
