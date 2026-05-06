import { useState, useEffect } from 'react'
import { AlertTriangle, Shield, Eye } from 'lucide-react'
import { RiskBadge } from '../ui/Badge'

export const ViolationAlert = ({ violation, onDismiss }) => {
  useEffect(() => {
    const t = setTimeout(onDismiss, 4000)
    return () => clearTimeout(t)
  }, [violation, onDismiss])

  if (!violation) return null

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[9999] animate-slide-up">
      <div className="flex items-center gap-3 bg-red-950/90 border border-red-500/50 rounded-xl px-5 py-3 shadow-glow backdrop-blur-xl max-w-md">
        <AlertTriangle size={18} className="text-red-400 flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-red-200 text-sm font-medium truncate">⚠️ Violation Detected</p>
          <p className="text-red-300/70 text-xs truncate">{violation.explanation}</p>
        </div>
        <RiskBadge level={violation.riskScore} />
      </div>
    </div>
  )
}

export const ProctoringStatus = ({ riskScore, violationCount, isFullscreen }) => (
  <div className="flex items-center gap-4">
    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs border transition-colors ${
      isFullscreen
        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
        : 'bg-red-500/10 border-red-500/30 text-red-400'
    }`}>
      <Eye size={13} />
      <span>{isFullscreen ? 'Monitored' : 'Not Fullscreen'}</span>
    </div>

    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs border ${
      violationCount === 0 ? 'bg-surface border-surface-border text-white/40' :
      riskScore === 'high'  ? 'bg-red-500/10 border-red-500/30 text-red-400' :
      riskScore === 'medium' ? 'bg-amber-500/10 border-amber-500/30 text-amber-400' :
                              'bg-brand-500/10 border-brand-500/30 text-brand-400'
    }`}>
      <Shield size={13} />
      <span>{violationCount} flag{violationCount !== 1 ? 's' : ''}</span>
    </div>
  </div>
)
