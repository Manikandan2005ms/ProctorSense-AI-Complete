import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Shield, PlayCircle, Trophy, AlertTriangle, LogOut, Clock, CheckCircle, XCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuthStore } from '../store/authStore'
import { StatsCard } from '../components/dashboard/StatsCard'
import { RiskBadge } from '../components/ui/Badge'
import api from '../utils/api'
import { Spinner } from '../components/ui/Spinner'

export default function StudentDashboard() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const [results,    setResults]    = useState([])
  const [violations, setViolations] = useState([])
  const [loading,    setLoading]    = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const [r, v] = await Promise.all([
          api.get('/results'),
          api.get('/violations/my'),
        ])
        setResults(r.data.results || [])
        setViolations(v.data.violations || [])
      } catch { toast.error('Failed to load data') }
      finally  { setLoading(false) }
    }
    load()
  }, [])

  const latestResult = results[0]
  const highRisk     = violations.filter(v => v.riskScore === 'high').length

  return (
    <div className="min-h-screen mesh-bg">
      {/* Header */}
      <header className="border-b border-surface-border bg-surface-card/80 backdrop-blur-xl sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-brand flex items-center justify-center shadow-glow-sm">
              <Shield size={18} className="text-white" />
            </div>
            <div>
              <h1 className="font-display font-semibold text-white text-sm">ProctorSense AI</h1>
              <p className="text-white/30 text-xs">Student Portal</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-white text-sm font-medium">{user?.name}</p>
              <p className="text-white/30 text-xs">{user?.email}</p>
            </div>
            <button onClick={() => { logout(); navigate('/login') }}
              className="p-2 rounded-lg hover:bg-surface-hover text-white/40 hover:text-white transition-colors">
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        {/* Welcome */}
        <div className="mb-8">
          <h2 className="font-display text-2xl font-bold text-white mb-1">
            Welcome back, <span className="text-brand-400">{user?.name?.split(' ')[0]}</span> 👋
          </h2>
          <p className="text-white/40 text-sm">Ready to take your exam? Your activity is monitored for integrity.</p>
        </div>

        {/* Stats */}
        {loading ? (
          <div className="flex justify-center py-12"><Spinner size="lg" /></div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
              <StatsCard icon={Trophy}       label="Exams Taken"      value={results.length}           color="brand" />
              <StatsCard icon={CheckCircle}  label="Best Score"       value={latestResult ? `${latestResult.percentage}%` : '—'} color="emerald" />
              <StatsCard icon={AlertTriangle} label="Total Flags"     value={violations.length}        color="amber" />
              <StatsCard icon={XCircle}      label="High Risk Events" value={highRisk}                 color="red" />
            </div>

            {/* Trial test card */}
            <div className="card border border-brand-500/20 mb-8 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-brand-500/5 to-purple-500/5 pointer-events-none" />
              <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="px-2.5 py-1 rounded-full bg-brand-500/20 border border-brand-500/30 text-brand-300 text-xs font-medium">
                      Trial Test
                    </span>
                    <span className="text-white/30 text-xs flex items-center gap-1"><Clock size={11} />10 minutes</span>
                  </div>
                  <h3 className="font-display text-xl font-bold text-white mb-1">AI Proctoring Trial Test</h3>
                  <p className="text-white/50 text-sm">10 MCQ questions · Aptitude + CS Basics + Logic</p>
                  <div className="flex items-center gap-4 mt-3">
                    {[['10', 'Questions'], ['10 min', 'Duration'], ['1 mark', 'Per Q']].map(([v, l]) => (
                      <div key={l} className="text-center">
                        <p className="text-white font-semibold text-sm">{v}</p>
                        <p className="text-white/30 text-xs">{l}</p>
                      </div>
                    ))}
                  </div>
                </div>
                <button
                  onClick={() => navigate('/exam/trial')}
                  className="btn-primary flex items-center gap-2 shadow-glow whitespace-nowrap"
                >
                  <PlayCircle size={18} />
                  Start Exam
                </button>
              </div>
            </div>

            {/* Past results */}
            {results.length > 0 && (
              <div className="card">
                <h3 className="font-display font-semibold text-white mb-4">Past Results</h3>
                <div className="space-y-3">
                  {results.map(r => (
                    <button
                      key={r._id}
                      onClick={() => navigate(`/result/${r._id}`)}
                      className="w-full flex items-center gap-4 p-4 rounded-xl border border-surface-border hover:border-brand-500/30 hover:bg-surface-hover transition-all text-left"
                    >
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-display font-bold text-sm border
                        ${r.percentage >= 70 ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400' :
                          r.percentage >= 40 ? 'bg-amber-500/15   border-amber-500/30   text-amber-400' :
                                              'bg-red-500/15     border-red-500/30     text-red-400'}`}>
                        {r.grade}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-medium text-sm truncate">{r.testName}</p>
                        <p className="text-white/40 text-xs">{r.correct}/{r.totalMarks} correct · {Math.floor(r.timeTaken/60)}m {r.timeTaken%60}s</p>
                      </div>
                      <div className="text-right">
                        <p className="text-white font-semibold">{r.percentage}%</p>
                        <RiskBadge level={r.riskLevel} />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  )
}
