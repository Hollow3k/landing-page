import AsciiLandscape from './AsciiLandscape'
import './Footer.css'

const email = 'hello@example.com'

const columns = [
  {
    title: 'Services',
    links: [
      { label: 'Booking Automation', href: '#services' },
      { label: 'Custom Dashboards', href: '#services' },
      { label: 'Document Search', href: '#services' },
      { label: 'Interactive Storefronts', href: '#services' },
    ],
  },
  {
    title: 'Explore',
    links: [
      { label: 'Selected work', href: '#work' },
      { label: 'Why choose us', href: '#why-us' },
      { label: 'Ways to work together', href: '#models' },
      { label: 'Questions', href: '#faq' },
    ],
  },
]

function Footer() {
  return (
    <footer className="footer" id="contact">
      <AsciiLandscape variant="sunset" />

      <div className="footer-content">
        <div className="footer-intro">
          <a href="#home">Back to top ↑</a>
          <p>Design and development for online stores, dashboards and booking tools.</p>
        </div>

        {columns.map(({ title, links }) => (
          <nav key={title} aria-label={title}>
            <h2>{title}</h2>
            <ul>
              {links.map(({ label, href }) => (
                <li key={label}>
                  <a href={href}>{label}</a>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <div className="footer-contact">
          <h2>Contact</h2>
          <ul>
            <li>
              <a href={`mailto:${email}`}>{email}</a>
            </li>
            <li>Mon–Thu, 10 AM–4 PM UTC</li>
            <li>Available remotely</li>
          </ul>
        </div>
      </div>

      <p className="footer-copyright">© 2026 Angad Bajaj · All projects and figures are illustrative.</p>
    </footer>
  )
}

export default Footer
