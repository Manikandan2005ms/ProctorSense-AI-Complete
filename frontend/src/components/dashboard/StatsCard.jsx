import { TrendingUp } from 'lucide-react'

export const StatsCard = ({ icon: Icon, label, value, sub, color = 'brand', trend }) => {
  const colors = {
    brand:   { bg: 'bg-brand-500/10',   border: 'border-brand-500/20',   text: 'text-brand-400',   icon: 'text-brand-400' },
    emerald: { bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', text: 'text-emerald-400', icon: 'text-emerald-400' },
    amber:   { bg: 'bg-amber-500/10',   border: 'border-amber-500/20',   text: 'text-amber-400',   icon: 'text-amber-400' },
    red:     { bg: 'bg-red-500/10',     border: 'border-red-500/20',     text: 'text-red-400',     icon: 'text-red-400' },
    cyan:    { bg: 'bg-cyan-500/10',    border: 'border-cyan-500/20',    text: 'text-cyan-400',    icon: 'text-cyan-400' },
  }
  const c = colors[color] || colors.brand

  return (
    <div className={`glass glass-hover rounded-2xl p-6 border ${c.border}`}>
      <div className="flex items-start justify-between mb-4">
        <div className={`p-3 rounded-xl ${c.bg} border ${c.border}`}>
          <Icon size={20} className={c.icon} />
        </div>
        {trend !== undefined && (
          <div className="flex items-center gap-1 text-xs text-emerald-400">
            <TrendingUp size={12} />
            <span>+{trend}%</span>
          </div>
        )}
      </div>
      <div className="mt-2">
        <p className="text-3xl font-display font-bold text-white tabular-nums">{value}</p>
        <p className="text-sm text-white/50 mt-1 font-sans">{label}</p>
        {sub && <p className="text-xs text-white/30 mt-0.5">{sub}</p>}
      </div>
    </div>
  )
}
