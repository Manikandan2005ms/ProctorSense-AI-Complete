import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Shield, Users, AlertTriangle, Trophy, LogOut, BarChart3, RefreshCw, Plus, Download } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuthStore } from '../store/authStore'
import { StatsCard }      from '../components/dashboard/StatsCard'
import { ViolationTable } from '../components/dashboard/ViolationTable'
import { StudentList }    from '../components/dashboard/StudentList'
import { RiskPieChart, ViolationTrendChart, ViolationTypeChart } from '../components/dashboard/RiskChart'
import { ScoreAreaChart, GradeRadialChart } from '../components/dashboard/ScoreChart'
import { Modal }   from '../components/ui/Modal'
import { Spinner } from '../components/ui/Spinner'
import { RiskBadge } from '../components/ui/Badge'
import api from '../utils/api'

const API_BASE = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000'

export default function AdminDashboard() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  const [stats,      setStats]      = useState(null)
  const [students,   setStudents]   = useState([])
  const [violations, setViolations] = useState([])
  const [results,    setResults]    = useState([])
  const [loading,    setLoading]    = useState(true)
  const [activeTab,  setActiveTab]  = useState('overview')
  const [imageModal, setImageModal] = useState(null)
  const [studentModal, setStudentModal] = useState(null)

  const load = async () => {
    setLoading(true)
    try {
      const [s, st, v, r] = await Promise.all([
        api.get('/dashboard/stats'),
        api.get('/auth/students'),
        api.get('/violations/all?limit=100'),
        api.get('/dashboard/results'),
      ])
      setStats(s.data.stats)
      setStudents(st.data.students || [])
      setViolations(v.data.violations || [])
      setResults(r.data.results || [])
    } catch { toast.error('Failed to load dashboard') }
    finally  { setLoading(false) }
  }

  const handleDownload = async (testId) => {
    try {
      const response = await api.get(`/exam/export?testId=${testId}`, { responseType: 'blob' })
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `report_${testId}.csv`)
      document.body.appendChild(link)
      link.click()
      link.remove()
    } catch {
      toast.error('Failed to download report')
    }
  }

  useEffect(() => { load() }, [])

  const tabs = [
    { id: 'overview',   label: 'Overview',   icon: BarChart3 },
    { id: 'students',   label: 'Students',   icon: Users },
    { id: 'violations', label: 'Violations', icon: AlertTriangle },
    { id: 'results',    label: 'Results',    icon: Trophy },
  ]

  return (
    <div className="min-h-screen mesh-bg">
      {/* Header */}
      <header className="border-b border-surface-border bg-surface-card/90 backdrop-blur-xl sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-brand flex items-center justify-center shadow-glow-sm">
              <Shield size={18} className="text-white" />
            </div>
            <div>
              <h1 className="font-display font-semibold text-white text-sm">ProctorSense AI</h1>
              <p className="text-white/30 text-xs">Admin Dashboard</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={load} className="p-2 rounded-lg hover:bg-surface-hover text-white/40 hover:text-white transition-colors">
              <RefreshCw size={16} />
            </button>
            <div className="text-right hidden sm:block mr-1">
              <p className="text-white text-sm font-medium">{user?.name}</p>
              <p className="text-amber-400 text-xs">Administrator</p>
            </div>
            <button onClick={() => navigate('/admin/create-quiz')} 
              className="btn-primary flex items-center gap-2 py-1.5 px-3 text-xs shadow-glow mr-2">
              <Plus size={14} /> Create Quiz
            </button>
            <button onClick={() => { logout(); navigate('/login') }}
              className="p-2 rounded-lg hover:bg-surface-hover text-white/40 hover:text-white transition-colors">
              <LogOut size={17} />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="max-w-7xl mx-auto px-6 flex gap-1 pb-0 overflow-x-auto">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-all whitespace-nowrap
                ${activeTab === id
                  ? 'border-brand-500 text-brand-400'
                  : 'border-transparent text-white/40 hover:text-white/70'}`}
            >
              <Icon size={15} />{label}
            </button>
          ))}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {loading ? (
          <div className="flex justify-center py-20"><Spinner size="lg" /></div>
        ) : (
          <>
            {/* OVERVIEW TAB */}
            {activeTab === 'overview' && (
              <div className="space-y-6 animate-fade-in">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <StatsCard icon={Users}         label="Total Students"  value={stats?.totalStudents || 0}  color="brand" />
                  <StatsCard icon={Trophy}        label="Exams Taken"     value={stats?.totalResults || 0}   color="emerald" />
                  <StatsCard icon={AlertTriangle} label="Violations"      value={stats?.totalViolations || 0} color="amber" />
                  <StatsCard icon={BarChart3}     label="Avg Score"       value={`${stats?.avgScore || 0}%`} color="cyan" />
                </div>

                <div className="grid lg:grid-cols-3 gap-6">
                  <RiskPieChart          data={stats?.riskBreakdown || []} />
                  <ViolationTrendChart   data={stats?.sevenDays || []} />
                  <ViolationTypeChart    data={stats?.violationsByType || []} />
                </div>

                <div className="grid lg:grid-cols-2 gap-6">
                  <ScoreAreaChart  results={results} />
                  <GradeRadialChart results={results} />
                </div>

                <StudentList
                  students={students.slice(0, 8)}
                  results={results}
                  violations={violations}
                  onSelect={setStudentModal}
                />
              </div>
            )}

            {/* STUDENTS TAB */}
            {activeTab === 'students' && (
              <div className="animate-fade-in">
                <StudentList
                  students={students}
                  results={results}
                  violations={violations}
                  onSelect={setStudentModal}
                />
              </div>
            )}

            {/* VIOLATIONS TAB */}
            {activeTab === 'violations' && (
              <div className="animate-fade-in space-y-6">
                <ViolationTable violations={violations} onViewImage={setImageModal} />
              </div>
            )}

            {/* RESULTS TAB */}
            {activeTab === 'results' && (
              <div className="animate-fade-in card">
                <h3 className="font-display font-semibold text-white mb-4">All Test Results</h3>
                {results.length === 0 ? (
                  <p className="text-white/30 text-sm text-center py-8">No results yet</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm font-sans">
                      <thead>
                        <tr className="border-b border-surface-border">
                          {['Student','Test','Score','Correct','Wrong','Time','Violations','Risk','Action'].map(h => (
                            <th key={h} className="text-left text-white/40 font-medium px-3 pb-3 text-xs">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-surface-border">
                        {results.map(r => (
                          <tr key={r._id} className="hover:bg-surface-hover transition-colors">
                            <td className="px-3 py-3">
                              <p className="text-white text-xs font-medium">{r.studentId?.name || '—'}</p>
                              <p className="text-white/30 text-xs">{r.studentId?.email || ''}</p>
                            </td>
                            <td className="px-3 py-3 text-white/60 text-xs">{r.testName}</td>
                            <td className="px-3 py-3">
                              <span className={`font-semibold ${r.percentage>=70?'text-emerald-400':r.percentage>=40?'text-amber-400':'text-red-400'}`}>
                                {r.percentage}%
                              </span>
                            </td>
                            <td className="px-3 py-3 text-emerald-400 text-xs">{r.correct}</td>
                            <td className="px-3 py-3 text-red-400 text-xs">{r.wrong}</td>
                            <td className="px-3 py-3 text-white/50 text-xs font-mono">
                              {Math.floor(r.timeTaken/60)}m {r.timeTaken%60}s
                            </td>
                            <td className="px-3 py-3 text-white/60 text-xs">{r.violations}</td>
                            <td className="px-3 py-3"><RiskBadge level={r.riskLevel} /></td>
                            <td className="px-3 py-3">
                              <button 
                                onClick={() => handleDownload(r.testId)}
                                className="p-1.5 rounded-lg hover:bg-white/10 text-brand-400 transition-colors"
                                title="Download Report"
                              >
                                <Download size={14} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </main>

      {/* Screenshot modal */}
      <Modal open={!!imageModal} onClose={() => setImageModal(null)} title="Violation Screenshot" size="lg">
        {imageModal && (
          <div className="space-y-4">
            <div className="rounded-xl overflow-hidden border border-surface-border">
              <img
                src={`${API_BASE}${imageModal.image}`}
                alt="Violation screenshot"
                className="w-full object-contain max-h-96"
                onError={e => { e.target.src = ''; e.target.alt = 'Image not available' }}
              />
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="p-3 rounded-xl bg-surface border border-surface-border">
                <p className="text-white/40 text-xs">Event</p>
                <p className="text-white">{imageModal.eventType}</p>
              </div>
              <div className="p-3 rounded-xl bg-surface border border-surface-border">
                <p className="text-white/40 text-xs">Explanation</p>
                <p className="text-white text-xs">{imageModal.explanation}</p>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Student detail modal */}
      <Modal open={!!studentModal} onClose={() => setStudentModal(null)} title="Student Details" size="lg">
        {studentModal && (
          <div className="space-y-4">
            <div className="flex items-center gap-4 p-4 rounded-xl bg-surface border border-surface-border">
              <div className="w-12 h-12 rounded-full bg-brand-500/20 border border-brand-500/30 flex items-center justify-center text-brand-400 font-display font-bold text-lg">
                {studentModal.name?.[0]?.toUpperCase()}
              </div>
              <div>
                <p className="text-white font-semibold">{studentModal.name}</p>
                <p className="text-white/40 text-sm">{studentModal.email}</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: 'Violations', val: violations.filter(v => v.studentId?._id === studentModal._id).length, color: 'text-amber-400' },
                { label: 'Best Score', val: (() => { const r = results.filter(x => x.studentId?._id === studentModal._id); return r.length ? `${Math.max(...r.map(x=>x.percentage))}%` : '—' })(), color: 'text-emerald-400' },
                { label: 'Exams', val: results.filter(x => x.studentId?._id === studentModal._id).length, color: 'text-brand-400' },
              ].map(({ label, val, color }) => (
                <div key={label} className="p-4 rounded-xl bg-surface border border-surface-border text-center">
                  <p className={`text-2xl font-display font-bold ${color}`}>{val}</p>
                  <p className="text-white/40 text-xs mt-1">{label}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
