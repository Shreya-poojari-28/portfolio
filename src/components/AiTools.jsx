import { useState } from 'react'
import { hostOf } from '../format'
import { ArrowRight } from './Icons'
import SectionHeader from './SectionHeader'

// "AI Tools" section: the tools from admin → AI Tools, with category tabs to filter them.
export default function AiTools({ tools }) {
  // Tabs: "All" plus each category in order of first appearance (the admin order)
  const categories = [...new Set(tools.map((t) => t.category || 'Other'))]
  const [active, setActive] = useState('All')
  const current = active === 'All' || categories.includes(active) ? active : 'All'
  const shown = current === 'All' ? tools : tools.filter((t) => (t.category || 'Other') === current)

  const daily = tools.filter((t) => t.frequency === 'Daily').length
  const subtitle = `${tools.length} AI tool${tools.length === 1 ? '' : 's'} in my workflow${daily ? `, ${daily} of them every day` : ''}.`

  return (
    <section id="ai-tools" className="section" aria-labelledby="ai-tools-title">
      <div className="container">
        <SectionHeader id="ai-tools-title" kicker="Workflow" title="AI Tools" subtitle={subtitle} />

        {categories.length > 1 && (
          <div className="ai-tabs reveal" role="group" aria-label="Filter AI tools by category">
            {['All', ...categories].map((c) => {
              const count = c === 'All' ? tools.length : tools.filter((t) => (t.category || 'Other') === c).length
              return (
                <button
                  key={c}
                  type="button"
                  className={`ai-tab ${current === c ? 'is-active' : ''}`}
                  aria-pressed={current === c}
                  onClick={() => setActive(c)}
                >
                  {c} <span className="ai-tab__count">{count}</span>
                </button>
              )
            })}
          </div>
        )}

        <ul className="ai-grid" aria-live="polite">
          {shown.map((tool) => (
            <li key={tool._id} className="card ai-card">
              <div className="ai-card__head">
                <span className="ai-card__icon" aria-hidden="true">
                  {tool.icon ? <img src={tool.icon} alt="" width="30" height="30" loading="lazy" /> : (tool.name[0] || '?').toUpperCase()}
                </span>
                <div className="ai-card__title">
                  <h3>{tool.name}</h3>
                  <span className="muted">{tool.category || 'Other'}</span>
                </div>
                {tool.frequency && (
                  <span
                    className={`pill ai-freq ai-freq--${tool.frequency.toLowerCase()}`}
                    title={`Used ${tool.frequency.toLowerCase()}`}
                  >
                    {tool.frequency === 'Daily' && <span className="ai-freq__dot" aria-hidden="true" />}
                    {tool.frequency}
                  </span>
                )}
              </div>
              {tool.usage && <p className="ai-card__usage">{tool.usage}</p>}
              {tool.url && (
                <a className="ai-card__link" href={tool.url} target="_blank" rel="noopener noreferrer">
                  {hostOf(tool.url) || 'Visit'} <ArrowRight size={15} />
                  <span className="sr-only"> (opens {tool.name} in a new tab)</span>
                </a>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
