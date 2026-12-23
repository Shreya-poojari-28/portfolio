import ToolSection from './ToolSection'

// "Tools" section: everyday tools like GitHub or Linear, from admin → Tools
export default function Tools({ tools }) {
  const subtitle = `${tools.length} tool${tools.length === 1 ? '' : 's'} I work with.`

  return <ToolSection id="tools" kicker="Everyday stack" title="Tools" subtitle={subtitle} itemsLabel="tools" tools={tools} />
}
