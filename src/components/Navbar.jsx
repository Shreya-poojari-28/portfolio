import { useEffect, useState } from 'react'
import { initials } from '../format'
import { CloseIcon, MenuIcon, MoonIcon, SunIcon } from './Icons'

const THEME_KEY = 'portfolio:theme'

function currentTheme() {
  if (typeof document === 'undefined') return 'light' // build-time render: no browser yet
  return document.documentElement.dataset.theme ||
    (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
}

export default function Navbar({ name, links }) {
  const [open, setOpen] = useState(false)
  const [theme, setTheme] = useState(currentTheme)
  const [scrolled, setScrolled] = useState(false)

  // A shadow under the bar only once the page moves, so the hero stays clean
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close the mobile menu with Escape
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    try {
      localStorage.setItem(THEME_KEY, next)
    } catch {
      /* not remembered, but still switches */
    }
    setTheme(next)
  }

  return (
    <header className={`nav ${scrolled ? 'nav--scrolled' : ''}`}>
      <div className="container nav__inner">
        <a href="#top" className="nav__brand" onClick={() => setOpen(false)}>
          <span className="nav__mark" aria-hidden="true">{initials(name) || '•'}</span>
          <span className="nav__name">{name}</span>
        </a>

        <nav aria-label="Main" className={`nav__links ${open ? 'is-open' : ''}`} id="nav-links">
          {links.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)}>
              {l.label}
            </a>
          ))}
        </nav>

        <div className="nav__actions">
          <button
            type="button"
            className="icon-btn"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
          </button>
          {links.length > 0 && <button
            type="button"
            className="icon-btn nav__menu-btn"
            aria-expanded={open}
            aria-controls="nav-links"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>}
        </div>
      </div>
    </header>
  )
}
