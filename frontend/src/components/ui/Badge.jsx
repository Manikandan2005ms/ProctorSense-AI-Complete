export const RiskBadge = ({ level }) => {
  const map = {
    low:    { cls: 'badge-low',    label: 'Low Risk',    dot: 'bg-emerald-400' },
    medium: { cls: 'badge-medium', label: 'Med Risk',    dot: 'bg-amber-400' },
    high:   { cls: 'badge-high',   label: 'High Risk',   dot: 'bg-red-400' },
  }
  const { cls, label, dot } = map[level] || map.low
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${cls}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
      {label}
    </span>
  )
}

export const EventBadge = ({ type }) => {
  const map = {
    tab_switch:      { color: 'bg-orange-500/15 text-orange-400 border-orange-500/20', label: 'Tab Switch' },
    blur:            { color: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/20',  label: 'Focus Lost' },
    fullscreen_exit: { color: 'bg-red-500/15    text-red-400    border-red-500/20',     label: 'Fullscreen Exit' },
    cheating_app:    { color: 'bg-red-600/15    text-red-300    border-red-600/20',     label: 'Cheating App' },
    suspicious_app:  { color: 'bg-orange-600/15 text-orange-300 border-orange-600/20', label: 'Suspicious App' },
    personal_app:    { color: 'bg-blue-500/15   text-blue-400   border-blue-500/20',   label: 'Personal App' },
    copy_paste:      { color: 'bg-purple-500/15 text-purple-400 border-purple-500/20', label: 'Copy/Paste' },
    right_click:     { color: 'bg-gray-500/15   text-gray-400   border-gray-500/20',   label: 'Right Click' },
  }
  const { color, label } = map[type] || { color: 'bg-gray-500/15 text-gray-400 border-gray-500/20', label: type }
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs border ${color}`}>{label}</span>
  )
}
