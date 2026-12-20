import { formatMonth, groupByCategory } from '../format'
import { ArrowRight, FileIcon, GithubIcon, LinkedinIcon, MailIcon, PinIcon } from './Icons'

// Everything a recruiter needs in the first screen: who, what, proof, and how to reach out.
export default function Hero({ profile, skills, projects, workProjects = [], experiences }) {
  const categories = groupByCategory(skills).map((g) => g.category)

  // Unique technologies across skills and projects (personal and work): a quick sense of range
  const techCount = new Set([
    ...skills.map((s) => s.name.toLowerCase()),
    ...[...projects, ...workProjects].flatMap((p) => p.technologies || []).map((t) => t.toLowerCase()),
  ]).size

  const latest = [...projects]
    .filter((p) => p.completedOn)
    .sort((a, b) => b.completedOn.localeCompare(a.completedOn))[0]

  const topSkills = [...skills].sort((a, b) => b.level - a.level).slice(0, 4)

  const stats = [
    { value: projects.length, label: projects.length === 1 ? 'Project' : 'Projects' },
    { value: skills.length, label: skills.length === 1 ? 'Skill' : 'Skills' },
    { value: techCount, label: 'Technologies' },
    experiences.length > 0 && { value: experiences.length, label: experiences.length === 1 ? 'Role' : 'Roles' },
  ].filter(Boolean)

  return (
    <section className="hero" id="home" aria-labelledby="hero-title">
      <div className="hero__bg" aria-hidden="true" />
      <div className="container hero__grid">
        <div className="hero__copy">
          <div className="hero__badges">
            {profile.photo && <img className="hero__photo" src={profile.photo} alt={profile.name} width="64" height="64" />}
            {(profile.role || categories.length > 0) && (
              <p className="eyebrow">
                <span className="eyebrow__dot" aria-hidden="true" />
                {profile.role || categories.join(' · ')}
              </p>
            )}
            {profile.openToWork && (
              <p className="eyebrow eyebrow--live">
                <span className="eyebrow__dot" aria-hidden="true" />
                Open to opportunities
              </p>
            )}
          </div>
          <h1 id="hero-title" className="hero__title">
            Hi, I’m <span className="accent-text">{profile.name}</span>
          </h1>
          {profile.intro && <p className="hero__intro">{profile.intro}</p>}
          {profile.location && (
            <p className="hero__meta">
              <PinIcon size={16} /> {profile.location}
            </p>
          )}

          <div className="hero__cta">
            {projects.length > 0 && (
              <a href="/projects" className="btn btn--primary">
                View projects <ArrowRight size={16} />
              </a>
            )}
            {profile.email && (
              <a href={`mailto:${profile.email}`} className="btn btn--ghost">
                <MailIcon size={16} /> Email me
              </a>
            )}
            {profile.resume && (
              <a href={profile.resume} target="_blank" rel="noopener noreferrer" className="btn btn--ghost">
                <FileIcon size={16} /> Resume
              </a>
            )}
          </div>

          <div className="hero__socials">
            {profile.github && (
              <a href={profile.github} target="_blank" rel="noopener noreferrer" className="icon-btn" aria-label="GitHub profile">
                <GithubIcon />
              </a>
            )}
            {profile.linkedin && (
              <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="icon-btn" aria-label="LinkedIn profile">
                <LinkedinIcon />
              </a>
            )}
          </div>
        </div>

        {/* "At a glance" summary, computed live from the admin data */}
        <aside className="glance card" aria-label="At a glance">
          <p className="glance__label">At a glance</p>
          <dl className="glance__stats">
            {stats.map((s) => (
              <div key={s.label} className="glance__stat">
                <dt>{s.label}</dt>
                <dd>{s.value}</dd>
              </div>
            ))}
          </dl>

          {topSkills.length > 0 && (
            <div className="glance__block">
              <p className="glance__label">Strongest skills</p>
              <ul className="glance__skills">
                {topSkills.map((s) => (
                  <li key={s._id}>
                    {s.icon && <img src={s.icon} alt="" width="20" height="20" loading="lazy" />}
                    <span className="glance__skill-name">{s.name}</span>
                    <span className="meter" role="img" aria-label={`${s.name}: ${s.level} out of 100`}>
                      <span style={{ width: `${s.level}%` }} />
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {latest && (
            <a href="/projects" className="glance__latest">
              <span className="glance__label">Latest project</span>
              <strong>{latest.name}</strong>
              <span className="muted">{formatMonth(latest.completedOn)}</span>
            </a>
          )}
        </aside>
      </div>
    </section>
  )
}
