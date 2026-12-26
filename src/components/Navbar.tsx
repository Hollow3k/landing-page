const links = [
  { label: 'Services', href: '#services' },
  { label: 'Work', href: '#work' },
  { label: 'About', href: '#why-us' },
]

function Navbar() {
  return (
    <header className="navbar">
      <a className="navbar-home" href="#home">
        Home
      </a>
      <nav aria-label="Main">
        <ul className="navbar-links">
          {links.map((link) => (
            <li key={link.href}>
              <a href={link.href}>{link.label}</a>
            </li>
          ))}
        </ul>
      </nav>
      <a className="button button-primary navbar-cta" href="#contact">
        Get started
      </a>
    </header>
  )
}

export default Navbar
