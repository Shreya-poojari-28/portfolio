import { FileIcon, GithubIcon, LinkedinIcon, MailIcon } from './Icons'

export default function Contact({ profile }) {
  const links = [
    profile.email && { href: `mailto:${profile.email}`, label: profile.email, icon: <MailIcon />, primary: true },
    profile.linkedin && { href: profile.linkedin, label: 'LinkedIn', icon: <LinkedinIcon />, external: true },
    profile.github && { href: profile.github, label: 'GitHub', icon: <GithubIcon />, external: true },
    profile.resume && { href: profile.resume, label: 'Resume', icon: <FileIcon />, external: true },
  ].filter(Boolean)

  return (
    <section id="contact" className="section" aria-labelledby="contact-title">
      <div className="container">
        <div className="contact card reveal">
          <p className="kicker">Contact</p>
          <h2 id="contact-title">{profile.contactTitle || 'Let’s work together'}</h2>
          <p className="muted contact__lead">
            {profile.contactText || 'Have a role, a project or just a question? The quickest way to reach me is below.'}
          </p>
          <div className="contact__links">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className={`btn ${l.primary ? 'btn--primary' : 'btn--ghost'}`}
                {...(l.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              >
                {l.icon} {l.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
