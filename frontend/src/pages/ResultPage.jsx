import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Trophy, CheckCircle2, XCircle, Clock, Shield, Home, RotateCcw } from 'lucide-react'
import { Spinner } from '../components/ui/Spinner'
import { RiskBadge } from '../components/ui/Badge'
import { QuestionCard } from '../components/exam/QuestionCard'
import api from '../utils/api'
import toast from 'react-hot-toast'

export default function ResultPage() {
  const { resultId } = useParams()
  const navigate = useNavigate()
  const [result,  setResult]  = useState(null)
  const [loading, setLoading] = useState(true)
  const [showReview, setShowReview] = useState(false)

  useEffect(() => {
    api.get(`/results/${resultId}`)
      .then(r => setResult(r.data.result))
      .catch(() => toast.error('Result not found'))
      .finally(() => setLoading(false))
  }, [resultId])

  if (loading) return (
    <div className="min-h-screen mesh-bg flex items-center justify-center"><Spinner size="lg" /></div>
  )

  if (!result) return (
    <div className="min-h-screen mesh-bg flex items-center justify-center">
      <p className="text-white/50">Result not found</p>
    </div>
  )

  const scoreColor =
    result.percentage >= 70 ? 'text-emerald-400' :
    result.percentage >= 40 ? 'text-amber-400'   : 'text-red-400'

  const ringColor =
    result.percentage >= 70 ? 'stroke-emerald-500' :
    result.percentage >= 40 ? 'stroke-amber-500'   : 'stroke-red-500'

  const circumference = 2 * Math.PI * 54
  const dash = (result.percentage / 100) * circumference

  return (
    <div className="min-h-screen mesh-bg py-10 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10 animate-slide-up">
          <h1 className="font-display text-3xl font-bold text-white mb-2">Exam Complete 🎉</h1>
          <p className="text-white/40">AI Proctoring Trial Test · {new Date(result.submittedAt).toLocaleDateString()}</p>
        </div>

        {/* Score circle + stats */}
        <div className="grid sm:grid-cols-2 gap-6 mb-8">
          {/* Score */}
          <div className="card flex flex-col items-center justify-center border border-surface-border">
            <svg width="140" height="140" viewBox="0 0 140 140">
              <circle cx="70" cy="70" r="54" fill="none" stroke="#1e1e38" strokeWidth="10" />
              <circle
                cx="70" cy="70" r="54" fill="none"
                className={ringColor} strokeWidth="10"
                strokeLinecap="round" strokeDasharray={`${dash} ${circumference}`}
                strokeDashoffset={circumference * 0.25}
                style={{ transition: 'stroke-dasharray 1s ease' }}
              />
              <text x="70" y="65" textAnchor="middle" fill="white" fontSize="26" fontFamily="Space Grotesk" fontWeight="700">
                {result.percentage}%
              </text>
              <text x="70" y="84" textAnchor="middle" fill="#ffffff50" fontSize="13" fontFamily="DM Sans">
                Grade {result.grade}
              </text>
            </svg>
            <RiskBadge level={result.riskLevel} />
          </div>

          {/* Stats grid */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: CheckCircle2, label: 'Correct',    val: result.correct,     color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' },
              { icon: XCircle,     label: 'Wrong',       val: result.wrong,       color: 'text-red-400',     bg: 'bg-red-500/10 border-red-500/20' },
              { icon: Clock,       label: 'Time Taken',  val: `${Math.floor(result.timeTaken/60)}m ${result.timeTaken%60}s`, color: 'text-brand-400', bg: 'bg-brand-500/10 border-brand-500/20' },
              { icon: Shield,      label: 'Violations',  val: result.violations,  color: 'text-amber-400',   bg: 'bg-amber-500/10 border-amber-500/20' },
            ].map(({ icon: Icon, label, val, color, bg }) => (
              <div key={label} className={`glass rounded-2xl p-5 border ${bg} flex flex-col gap-2`}>
                <Icon size={18} className={color} />
                <p className={`text-2xl font-display font-bold ${color}`}>{val}</p>
                <p className="text-white/40 text-xs">{label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Score bar */}
        <div className="card mb-6">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-white/60">Score: {result.score}/{result.totalMarks}</span>
            <span className={`font-medium ${scoreColor}`}>{result.percentage}%</span>
          </div>
          <div className="h-3 bg-surface rounded-full overflow-hidden border border-surface-border">
            <div
              className={`h-full rounded-full transition-all duration-1000 ${
                result.percentage >= 70 ? 'bg-gradient-to-r from-emerald-500 to-emerald-400' :
                result.percentage >= 40 ? 'bg-gradient-to-r from-amber-500 to-amber-400' :
                                         'bg-gradient-to-r from-red-500 to-red-400'
              }`}
              style={{ width: `${result.percentage}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-white/30 mt-2">
            <span>0</span><span>Pass: 40%</span><span>Merit: 70%</span><span>100%</span>
          </div>
        </div>

        {/* Review answers toggle */}
        <div className="mb-6">
          <button
            onClick={() => setShowReview(v => !v)}
            className="btn-secondary w-full flex items-center justify-center gap-2"
          >
            {showReview ? 'Hide' : 'Review'} Answers
          </button>
        </div>

        {showReview && result.answers?.length > 0 && (
          <div className="space-y-4 mb-8">
            {result.answers.map((a, i) => a.questionId && (
              <QuestionCard
                key={i}
                question={a.questionId}
                index={i}
                selected={a.selected}
                showResult={true}
              />
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3 justify-center">
          <button onClick={() => navigate('/dashboard')} className="btn-secondary flex items-center gap-2">
            <Home size={15} /> Dashboard
          </button>
          <button onClick={() => navigate('/exam/trial')} className="btn-primary flex items-center gap-2">
            <RotateCcw size={15} /> Retake Test
          </button>
        </div>
      </div>
    </div>
  )
}
