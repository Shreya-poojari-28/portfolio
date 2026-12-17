export default function SectionHeader({ id, kicker, title, subtitle }) {
  return (
    <div className="section-head reveal">
      {kicker && <p className="kicker">{kicker}</p>}
      <h2 id={id}>{title}</h2>
      {subtitle && <p className="muted">{subtitle}</p>}
    </div>
  )
}
