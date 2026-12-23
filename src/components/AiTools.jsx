import ToolSection from './ToolSection'

// "AI Tools" section: the tools from admin → AI Tools
export default function AiTools({ tools }) {
  const daily = tools.filter((t) => t.frequency === 'Daily').length
  const subtitle = `${tools.length} AI tool${tools.length === 1 ? '' : 's'} in my workflow${daily ? `, ${daily} of them every day` : ''}.`

  return <ToolSection id="ai-tools" kicker="Workflow" title="AI Tools" subtitle={subtitle} itemsLabel="AI tools" tools={tools} />
}
