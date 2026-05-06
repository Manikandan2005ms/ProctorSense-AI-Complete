import { AlertTriangle } from 'lucide-react'

export const ExamTimer = ({ remaining, formatRemaining, percent }) => {
  const isWarning  = remaining <= 120 // 2 min
  const isCritical = remaining <= 30

  return (
    <div className={`flex items-center gap-3 px-4 py-2 rounded-xl border transition-all duration-300 ${
      isCritical
        ? 'bg-red-500/10 border-red-500/40 animate-pulse'
        : isWarning
          ? 'bg-amber-500/10 border-amber-500/30'
          : 'bg-surface-card border-surface-border'
    }`}>
      {(isWarning || isCritical) && (
        <AlertTriangle size={16} className={isCritical ? 'text-red-400' : 'text-amber-400'} />
      )}
      <span className={`font-mono text-xl font-semibold tabular-nums ${
        isCritical ? 'text-red-400' : isWarning ? 'text-amber-400' : 'text-white'
      }`}>
        {formatRemaining}
      </span>
    </div>
  )
}
