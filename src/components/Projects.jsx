import { useState } from 'react'
import { formatMonth, hostOf } from '../format'
import { CalendarIcon, ExternalIcon, GithubIcon, ImagesIcon, StarIcon } from './Icons'
import Lightbox from './Lightbox'
import SectionHeader from './SectionHeader'

const CLAMP_AT = 140 // characters; longer descriptions get a "Read more" toggle

function ProjectCard({ project, onOpenGallery }) {
  const [expanded, setExpanded] = useState(false)
  const shots = project.screenshots || []
  const long = (project.description || '').length > CLAMP_AT
  const host = hostOf(project.liveUrl)

  return (
    <article className={`card project reveal ${project.isFeatured ? 'project--featured' : ''}`}>
      <div className="project__media">
        <div className="browser" aria-hidden="true">
          <span /><span /><span />
          {host && <em>{host}</em>}
        </div>
        {shots.length > 0 ? (
          <button type="button" className="project__cover" onClick={() => onOpenGallery(project, 0)} aria-label={`Open ${shots.length} screenshot${shots.length > 1 ? 's' : ''} of ${project.name}`}>
            <img src={shots[0]} alt={`${project.name} screenshot`} loading="lazy" />
            {shots.length > 1 && (
              <span className="project__count">
                <ImagesIcon size={14} /> {shots.length}
              </span>
            )}
          </button>
        ) : (
          <div className="project__cover project__cover--empty" aria-hidden="true">{project.name}</div>
        )}
      </div>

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

        <h3 className="project__title">{project.name}</h3>

        {project.description && (
          <>
            <p className={`project__desc ${long && !expanded ? 'is-clamped' : ''}`} id={`desc-${project._id}`}>
              {project.description}
            </p>
            {long && (
              <button type="button" className="link-btn" aria-expanded={expanded} aria-controls={`desc-${project._id}`} onClick={() => setExpanded((e) => !e)}>
                {expanded ? 'Show less' : 'Read more'}
              </button>
            )}
          </>
        )}

        {project.technologies?.length > 0 && (
          <ul className="chips" aria-label="Technologies">
            {project.technologies.map((t) => (
              <li key={t} className="chip">{t}</li>
            ))}
          </ul>
        )}

        {(project.liveUrl || project.githubUrl) && (
          <div className="project__actions">
            {project.liveUrl && (
              <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="btn btn--primary btn--sm">
                <ExternalIcon size={15} /> Live demo
              </a>
            )}
            {project.githubUrl && (
              <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="btn btn--ghost btn--sm">
                <GithubIcon size={15} /> Source code
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  )
}

export default function Projects({ projects }) {
  const [gallery, setGallery] = useState(null) // { project, index }

  // Featured first; within each group the admin's order is kept (sort is stable)
  const sorted = [...projects].sort((a, b) => Number(!!b.isFeatured) - Number(!!a.isFeatured))

  return (
    <section id="projects" className="section section--alt" aria-labelledby="projects-title">
      <div className="container">
        <SectionHeader id="projects-title" kicker="Selected work" title="Projects" subtitle="Click a screenshot to see the full gallery." />
        <div className="projects-grid">
          {sorted.map((p) => (
            <ProjectCard key={p._id} project={p} onOpenGallery={(project, index) => setGallery({ project, index })} />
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
