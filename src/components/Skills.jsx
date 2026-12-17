import { groupByCategory, levelLabel } from '../format'
import SectionHeader from './SectionHeader'

export default function Skills({ skills }) {
  const groups = groupByCategory(skills)

  return (
    <section id="skills" className="section" aria-labelledby="skills-title">
      <div className="container">
        <SectionHeader id="skills-title" kicker="Toolkit" title="Skills" subtitle={`${skills.length} skills across ${groups.length} ${groups.length === 1 ? 'area' : 'areas'}`} />

        <div className="skills-grid">
          {groups.map((group) => {
            const avg = Math.round(group.items.reduce((n, s) => n + (s.level || 0), 0) / group.items.length)
            return (
              <article key={group.category} className="card skill-group reveal">
                <header className="skill-group__head">
                  <h3>{group.category}</h3>
                  <span className="pill">{group.items.length} · avg {avg}%</span>
                </header>
                <ul className="skill-list">
                  {group.items.map((skill) => (
                    <li key={skill._id} className="skill" tabIndex={skill.description ? 0 : undefined} title={skill.description || undefined}>
                      <span className="skill__icon">
                        {skill.icon ? (
                          <img src={skill.icon} alt={skill.name} width="28" height="28" loading="lazy" />
                        ) : (
                          <span aria-hidden="true">{skill.name[0]}</span>
                        )}
                      </span>
                      <span className="skill__body">
                        <span className="skill__row">
                          <span className="skill__name">{skill.name}</span>
                          <span className="skill__level">{levelLabel(skill.level)}</span>
                        </span>
                        <span className="meter meter--lg" role="img" aria-label={`${skill.name} proficiency: ${skill.level} out of 100`}>
                          <span style={{ width: `${skill.level}%` }} />
                        </span>
                      </span>
                      {skill.description && (
                        <span className="tooltip" role="tooltip">
                          {skill.description}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
