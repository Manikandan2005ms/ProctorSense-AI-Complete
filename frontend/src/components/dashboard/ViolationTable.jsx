import { RiskBadge, EventBadge } from '../ui/Badge'
import { Camera } from 'lucide-react'

export const ViolationTable = ({ violations = [], onViewImage }) => (
  <div className="card">
    <h3 className="font-display font-semibold text-white mb-4">Recent Violations</h3>
    {violations.length === 0 ? (
      <p className="text-white/30 text-sm text-center py-8">No violations recorded</p>
    ) : (
      <div className="overflow-x-auto -mx-2">
        <table className="w-full text-sm font-sans">
          <thead>
            <tr className="border-b border-surface-border">
              {['Student','Event','App','Duration','Risk','Explanation','Screenshot'].map(h => (
                <th key={h} className="text-left text-white/40 font-medium px-2 pb-3 text-xs whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-border">
            {violations.map((v) => (
              <tr key={v._id} className="hover:bg-surface-hover transition-colors">
                <td className="px-2 py-3 whitespace-nowrap">
                  <p className="text-white font-medium text-xs">{v.studentId?.name || 'Student'}</p>
                  <p className="text-white/30 text-xs">{v.studentId?.email || ''}</p>
                </td>
                <td className="px-2 py-3"><EventBadge type={v.eventType} /></td>
                <td className="px-2 py-3 text-white/60 text-xs">{v.appDetected || '—'}</td>
                <td className="px-2 py-3 text-white/60 text-xs font-mono">{v.duration}s</td>
                <td className="px-2 py-3"><RiskBadge level={v.riskScore} /></td>
                <td className="px-2 py-3 text-white/50 text-xs max-w-xs truncate">{v.explanation}</td>
                <td className="px-2 py-3">
                  {v.image ? (
                    <button
                      onClick={() => onViewImage?.(v)}
                      className="flex items-center gap-1 text-brand-400 hover:text-brand-300 text-xs transition-colors"
                    >
                      <Camera size={13} />
                      View
                    </button>
                  ) : <span className="text-white/20 text-xs">—</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
  </div>
)
