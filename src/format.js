const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

// "2025-03" -> "Mar 2025"; anything unexpected is shown as-is rather than crashing
export function formatMonth(value) {
  const match = /^(\d{4})-(\d{2})$/.exec(value || '')
  if (!match) return value || ''
  const month = MONTHS[Number(match[2]) - 1]
  return month ? `${month} ${match[1]}` : value
}

export function formatRange(start, end) {
  return `${formatMonth(start)} – ${end ? formatMonth(end) : 'Present'}`
}

// "Shreya Poojari" -> "SP"
export function initials(text) {
  return (text || '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('')
}

// Groups skills by category, keeping the order in which categories first appear
export function groupByCategory(skills) {
  const groups = new Map()
  for (const skill of skills) {
    const key = skill.category?.trim() || 'Other'
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(skill)
  }
  return [...groups].map(([category, items]) => ({ category, items }))
}

// Words, not just numbers, read faster at a glance
export function levelLabel(level) {
  if (level >= 85) return 'Expert'
  if (level >= 65) return 'Advanced'
  if (level >= 40) return 'Intermediate'
  return 'Learning'
}

export function hostOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return ''
  }
}
