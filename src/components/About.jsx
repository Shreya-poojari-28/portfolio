import { MailIcon, PinIcon } from './Icons'
import SectionHeader from './SectionHeader'

// Only rendered when "About me" is filled in on the admin Profile page
export default function About({ profile }) {
  const facts = [
    profile.role && { label: 'Role', value: profile.role },
    profile.location && { label: 'Based in', value: profile.location, icon: <PinIcon size={15} /> },
    profile.email && { label: 'Email', value: <a href={`mailto:${profile.email}`}>{profile.email}</a>, icon: <MailIcon size={15} /> },
    profile.openToWork && { label: 'Status', value: <span className="pill pill--live">Open to opportunities</span> },
  ].filter(Boolean)

  return (
    <section id="about" className="section" aria-labelledby="about-title">
      <div className="container about">
        <div>
          <SectionHeader id="about-title" kicker="Who I am" title="About me" />
          {facts.length > 0 && (
            <dl className="about__facts card reveal">
              {facts.map((f) => (
                <div key={f.label}>
                  <dt>{f.label}</dt>
                  <dd>{f.icon}{f.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
        <div className="about__text reveal">
          {/* Blank lines split paragraphs; the admin textarea may save Windows line breaks (\r\n) */}
          {profile.about.split(/\r?\n\s*\r?\n/).map((para) => para.trim()).filter(Boolean).map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>
      </div>
    </section>
  )
}
