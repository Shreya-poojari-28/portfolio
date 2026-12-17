import { initials } from '../format'
import { ArrowRight, ExternalIcon, FileIcon, GithubIcon, LinkedinIcon, MailIcon, PinIcon } from './Icons'

// Endless band of skills. The list is rendered twice so the loop has no gap;
// the second copy is hidden from screen readers. CSS pauses it on hover and
// stops it (and lets it wrap) for people who prefer reduced motion.
function SkillsTicker({ skills }) {
  const row = (copy) => (
    <ul className="ticker__row" aria-hidden={copy ? 'true' : undefined}>
      {skills.map((s) => (
        <li key={s._id} className="ticker__item">
          {s.icon ? <img src={s.icon} alt="" width="22" height="22" loading="lazy" /> : <span className="ticker__dot" aria-hidden="true" />}
          {s.name}
        </li>
      ))}
    </ul>
  )
  return (
    <div className="ticker" aria-label="Skills">
      <div className="ticker__track">
        {row(false)}
        {row(true)}
      </div>
    </div>
  )
}

const fillCopyright = (text, name) =>
  (text || '').replace(/\{year\}/g, String(new Date().getFullYear())).replace(/\{name\}/g, name || '')

// Content comes from admin → Footer (tagline, links, copyright, note, switches) and
// admin → Profile (name, role, photo, contact links), so nothing here is hard-coded.
export default function SiteFooter({ profile, footer, navLinks, skills }) {
  const connect = [
    profile.email && { href: `mailto:${profile.email}`, label: 'Email', icon: <MailIcon size={16} /> },
    profile.linkedin && { href: profile.linkedin, label: 'LinkedIn', icon: <LinkedinIcon size={16} />, external: true },
    profile.github && { href: profile.github, label: 'GitHub', icon: <GithubIcon size={16} />, external: true },
    profile.resume && { href: profile.resume, label: 'Resume', icon: <FileIcon size={16} />, external: true },
  ].filter(Boolean)

  const showNav = footer.showNavigation && navLinks.length > 0
  const copyright = fillCopyright(footer.copyright, profile.name)
  const ext = { target: '_blank', rel: 'noopener noreferrer' }

  return (
    <>
      {footer.showSkillsTicker && skills.length > 0 && <SkillsTicker skills={skills} />}

      <footer className="site-footer">
        <div className="site-footer__glow" aria-hidden="true" />
        <div className="container">
          <div className="site-footer__grid">
            {/* Brand */}
            <div className="site-footer__brand">
              <a href="#top" className="site-footer__id">
                {profile.photo ? (
                  <img src={profile.photo} alt="" width="48" height="48" loading="lazy" />
                ) : (
                  <span className="nav__mark" aria-hidden="true">{initials(profile.name)}</span>
                )}
                <span>
                  <strong>{profile.name}</strong>
                  {profile.role && <span className="muted">{profile.role}</span>}
                </span>
              </a>
              {footer.tagline && <p className="site-footer__tagline">{footer.tagline}</p>}
              <div className="site-footer__meta">
                {profile.openToWork && (
                  <span className="pill pill--live">
                    <span className="site-footer__pulse" aria-hidden="true" /> Open to opportunities
                  </span>
                )}
                {profile.location && (
                  <span className="pill">
                    <PinIcon size={12} /> {profile.location}
                  </span>
                )}
              </div>
              {profile.email && (
                <a href={`mailto:${profile.email}`} className="site-footer__email">
                  {profile.email} <ArrowRight size={18} />
                </a>
              )}
            </div>

            {showNav && (
              <nav className="site-footer__col" aria-label="Footer">
                <h2>Explore</h2>
                <ul>
                  {navLinks.map((l) => (
                    <li key={l.href}><a href={l.href}>{l.label}</a></li>
                  ))}
                </ul>
              </nav>
            )}

            {connect.length > 0 && (
              <div className="site-footer__col">
                <h2>Connect</h2>
                <ul>
                  {connect.map((l) => (
                    <li key={l.label}>
                      <a href={l.href} {...(l.external ? ext : {})}>
                        {l.icon} {l.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {footer.links.length > 0 && (
              <div className="site-footer__col">
                <h2>More</h2>
                <ul>
                  {footer.links.map((l) => (
                    <li key={`${l.label}-${l.url}`}>
                      <a href={l.url} {...ext}>
                        {l.label} <ExternalIcon size={13} />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="site-footer__bottom">
            {copyright && <p>{copyright}</p>}
            {footer.note && <p className="muted">{footer.note}</p>}
            {footer.showBackToTop && (
              <a href="#top" className="site-footer__top" aria-label="Back to top">
                <ArrowRight size={18} />
              </a>
            )}
          </div>
        </div>
      </footer>
    </>
  )
}
