import { useState } from 'react'
import { formatMonth, hostOf } from '../format'
import CoverCarousel from './CoverCarousel'
import { BriefcaseIcon, CalendarIcon, CheckIcon, ExternalIcon, LockIcon, StarIcon } from './Icons'
import Lightbox from './Lightbox'
import SectionHeader from './SectionHeader'

// A project built at a job (admin → Professional Work). The code belongs to the employer,
// so instead of a source link the card says plainly what I did.
function WorkCard({ project, onOpenGallery, delay }) {
  const shots = project.screenshots || []
  const host = hostOf(project.liveUrl)
  const contributions = project.contributions || []

  return (
    <article className={`card project work reveal ${project.isFeatured ? 'project--featured' : ''}`}>
      {shots.length > 0 && (
        <div className="project__media">
          <div className="browser" aria-hidden="true">
            <span /><span /><span />
            {host && <em>{host}</em>}
          </div>
          <CoverCarousel name={project.name} images={shots} delay={delay} onOpen={(i) => onOpenGallery(project, i)} />
        </div>
      )}

      <div className="project__body">
        <div className="project__meta">
          {project.isFeatured && (
            <span className="pill pill--accent">
              <StarIcon size={12} /> Featured
            </span>
          )}
          <span className={`pill ${project.completedOn ? '' : 'pill--live'}`}>
            <CalendarIcon size={12} /> {project.completedOn ? formatMonth(project.completedOn) : 'In progress'}
          </span>
        </div>

        <div>
          <h3 className="project__title">{project.name}</h3>
          <p className="work__company">
            <BriefcaseIcon size={15} /> {project.company}
            {project.role && <span className="muted"> · {project.role}</span>}
          </p>
        </div>

        {project.description && <p className="project__desc">{project.description}</p>}

        {contributions.length > 0 && (
          <div>
            <h4 className="work__label">What I did</h4>
            <ul className="work__list">
              {contributions.map((c) => (
                <li key={c}>
                  <CheckIcon size={16} />
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {project.technologies?.length > 0 && (
          <ul className="chips" aria-label="Technologies">
            {project.technologies.map((t) => (
              <li key={t} className="chip">{t}</li>
            ))}
          </ul>
        )}

        <div className="project__actions work__actions">
          {project.liveUrl && (
            <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="btn btn--primary btn--sm">
              <ExternalIcon size={15} /> Visit live site
            </a>
          )}
          <span className="work__private">
            <LockIcon size={14} /> Code is private (company project)
          </span>
        </div>
      </div>
    </article>
  )
}

export default function WorkProjects({ projects }) {
  const [gallery, setGallery] = useState(null) // { project, index }

  // Featured first; within each group the admin's order is kept (sort is stable)
  const sorted = [...projects].sort((a, b) => Number(!!b.isFeatured) - Number(!!a.isFeatured))

  return (
    <section id="professional-work" className="section" aria-labelledby="professional-work-title">
      <div className="container">
        <SectionHeader
          id="professional-work-title"
          kicker="Real-world experience"
          title="Professional Work"
          subtitle="Production projects I built at work, and the parts I owned."
        />
        <div className="projects-grid work-grid">
          {sorted.map((p, i) => (
            <WorkCard key={p._id} project={p} delay={(i % 3) * 900} onOpenGallery={(project, index) => setGallery({ project, index })} />
          ))}
        </div>
      </div>

      {gallery && (
        <Lightbox
          title={gallery.project.name}
          images={gallery.project.screenshots}
          startIndex={gallery.index}
          onClose={() => setGallery(null)}
        />
      )}
    </section>
  )
}
