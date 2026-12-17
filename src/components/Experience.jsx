import { formatRange, initials } from '../format'
import { PinIcon } from './Icons'
import SectionHeader from './SectionHeader'

// Vertical timeline, newest first (the API already sorts it)
export default function Experience({ experiences }) {
  return (
    <section id="experience" className="section" aria-labelledby="experience-title">
      <div className="container">
        <SectionHeader id="experience-title" kicker="Career" title="Experience" />
        <ol className="timeline">
          {experiences.map((exp) => (
            <li key={exp._id} className="timeline__item reveal">
              <span className={`timeline__dot ${exp.endDate ? '' : 'is-current'}`} aria-hidden="true" />
              <article className="card exp">
                <div className="exp__logo">
                  {exp.logo ? <img src={exp.logo} alt={`${exp.company} logo`} loading="lazy" /> : <span aria-hidden="true">{initials(exp.company)}</span>}
                </div>
                <div className="exp__body">
                  <div className="exp__top">
                    <h3>{exp.role}</h3>
                    <span className={`pill ${exp.endDate ? '' : 'pill--live'}`}>{formatRange(exp.startDate, exp.endDate)}</span>
                  </div>
                  <p className="exp__company">
                    {exp.companyUrl ? (
                      <a href={exp.companyUrl} target="_blank" rel="noopener noreferrer">{exp.company}</a>
                    ) : (
                      exp.company
                    )}
                    {exp.employmentType && <span className="muted"> · {exp.employmentType}</span>}
                    {exp.location && (
                      <span className="muted exp__loc">
                        {' · '}
                        <PinIcon size={13} /> {exp.location}
                      </span>
                    )}
                  </p>
                  {exp.description && <p className="exp__desc">{exp.description}</p>}
                  {exp.technologies?.length > 0 && (
                    <ul className="chips" aria-label="Technologies">
                      {exp.technologies.map((t) => <li key={t} className="chip">{t}</li>)}
                    </ul>
                  )}
                </div>
              </article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
