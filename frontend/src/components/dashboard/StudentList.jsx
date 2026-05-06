import { User, ChevronRight } from 'lucide-react'
import { RiskBadge } from '../ui/Badge'

export const StudentList = ({ students = [], results = [], violations = [], onSelect }) => {
  const getStudentRisk = (studentId) => {
    const v = violations.filter(v => v.studentId?._id === studentId || v.studentId === studentId)
    const highCount = v.filter(x => x.riskScore === 'high').length
    if (highCount >= 3) return 'high'
    if (v.length >= 3)  return 'medium'
    return 'low'
  }

  const getStudentScore = (studentId) => {
    const r = results.find(r => r.studentId?._id === studentId || r.studentId === studentId)
    return r ? `${r.percentage}%` : '—'
  }

  return (
    <div className="card">
      <h3 className="font-display font-semibold text-white mb-4">Students ({students.length})</h3>
      <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
        {students.length === 0 ? (
          <p className="text-white/30 text-sm text-center py-8">No students yet</p>
        ) : students.map(s => (
          <button
            key={s._id}
            onClick={() => onSelect?.(s)}
            className="w-full flex items-center gap-3 p-3 rounded-xl border border-surface-border hover:border-brand-500/30 hover:bg-surface-hover transition-all text-left group"
          >
            <div className="w-9 h-9 rounded-full bg-brand-500/20 border border-brand-500/30 flex items-center justify-center flex-shrink-0">
              <User size={16} className="text-brand-400" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-medium truncate">{s.name}</p>
              <p className="text-white/40 text-xs truncate">{s.email}</p>
            </div>
            <RiskBadge level={getStudentRisk(s._id)} />
            <span className="text-white/40 text-xs font-mono w-8 text-right">{getStudentScore(s._id)}</span>
            <ChevronRight size={14} className="text-white/20 group-hover:text-brand-400 transition-colors" />
          </button>
        ))}
      </div>
    </div>
  )
}
