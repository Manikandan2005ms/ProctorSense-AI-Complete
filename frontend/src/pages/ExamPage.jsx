import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Send, Maximize, Shield } from 'lucide-react'
import toast from 'react-hot-toast'
import { useTimer }   from '../hooks/useTimer'
import { useProctor } from '../hooks/useProctor'
import { QuestionCard }       from '../components/exam/QuestionCard'
import { ExamTimer }          from '../components/exam/Timer'
import { ViolationAlert, ProctoringStatus } from '../components/exam/ProctoringOverlay'
import { Spinner }            from '../components/ui/Spinner'
import { enterFullscreen, isFullscreen, initScreenCapture, stopScreenCapture } from '../utils/proctoring'
import api from '../utils/api'

export default function ExamPage() {
  const { testId = 'trial' } = useParams()
  const navigate = useNavigate()

  const [questions,  setQuestions]  = useState([])
  const [answers,    setAnswers]    = useState({})   // { questionId: selectedIndex }
  const [current,    setCurrent]    = useState(0)
  const [loading,    setLoading]    = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [started,    setStarted]    = useState(false)
  const [violations, setViolations] = useState([])
  const [lastViol,   setLastViol]   = useState(null)
  const [riskScore,  setRiskScore]  = useState('low')
  const [fullscreen, setFullscreen] = useState(false)
  const [hasAttempted, setHasAttempted] = useState(false)

  const sessionId = useRef(`session_${Date.now()}_${Math.random().toString(36).slice(2)}`)
  const startTime = useRef(null)

  const DURATION = 600 // 10 minutes

  const { remaining, formatRemaining, percent, start: startTimer } = useTimer({
    totalSeconds: DURATION,
    autoStart: false,
    onExpire: () => { toast.error('Time up! Auto-submitting…'); handleSubmit(true) },
  })

  // Load questions and check attempts
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [qRes, aRes] = await Promise.all([
          api.get(`/questions?testId=${testId}`),
          api.get(`/exam/check-attempt?testId=${testId}`)
        ])
        setQuestions(qRes.data.questions || [])
        setHasAttempted(aRes.data.hasAttempted)
      } catch {
        toast.error('Failed to load exam data')
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [testId])

  // Fullscreen listener
  useEffect(() => {
    const fn = () => setFullscreen(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', fn)
    return () => document.removeEventListener('fullscreenchange', fn)
  }, [])

  const onViolation = useCallback((v, risk) => {
    setViolations(prev => [v, ...prev])
    setLastViol(v)
    setRiskScore(risk)
  }, [])

  useProctor({ sessionId: sessionId.current, enabled: started, onViolation })

  const startExam = async () => {
    const screenStarted = await initScreenCapture();
    if (!screenStarted) {
      toast.error('You must share your entire screen to start the exam.');
      return;
    }
    await enterFullscreen()
    setFullscreen(true)
    setStarted(true)
    startTimer()
    startTime.current = Date.now()
    toast.success('Exam started! Stay in fullscreen.')
  }

  const handleSelect = (questionId, selectedIdx) => {
    setAnswers(prev => ({ ...prev, [questionId]: selectedIdx }))
  }

  const handleSubmit = async (auto = false) => {
    if (submitting) return
    const answered = Object.keys(answers).length
    if (!auto && answered < questions.length) {
      const ok = window.confirm(`You've answered ${answered}/${questions.length} questions. Submit anyway?`)
      if (!ok) return
    }

    setSubmitting(true)
    const timeTaken = startTime.current ? Math.round((Date.now() - startTime.current) / 1000) : 0
    const formattedAnswers = questions.map(q => ({
      questionId: q._id,
      selected:   answers[q._id] ?? -1,
    }))

    try {
      const { data } = await api.post('/exam/submit', {
        testId, sessionId: sessionId.current, timeTaken, answers: formattedAnswers,
      })
      stopScreenCapture();
      toast.success('Exam submitted!')
      navigate(`/result/${data.result._id}`, { replace: true })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submit failed')
      setSubmitting(false)
    }
  }

  if (loading) return (
    <div className="min-h-screen mesh-bg flex items-center justify-center">
      <Spinner size="lg" />
    </div>
  )

  // Pre-start screen
  if (!started) return (
    <div className="min-h-screen mesh-bg flex items-center justify-center p-4">
      <div className="card max-w-lg w-full text-center border border-brand-500/20">
        <div className="w-16 h-16 rounded-2xl bg-gradient-brand flex items-center justify-center mx-auto mb-4 shadow-glow">
          <Shield size={28} className="text-white" />
        </div>
        <h2 className="font-display text-2xl font-bold text-white mb-2">AI Proctoring Trial Test</h2>
        <p className="text-white/50 text-sm mb-6">10 questions · 10 minutes · Fully proctored</p>

        <div className="grid grid-cols-2 gap-3 mb-6 text-left">
          {[
            ['📷', 'Event-based screenshots only'],
            ['🔒', 'Fullscreen mode required'],
            ['🚫', 'Tab switching detected'],
            ['🧠', 'AI risk scoring active'],
          ].map(([icon, txt]) => (
            <div key={txt} className="flex items-start gap-2 p-3 rounded-xl bg-surface border border-surface-border">
              <span className="text-base">{icon}</span>
              <span className="text-white/60 text-xs">{txt}</span>
            </div>
          ))}
        </div>

        {hasAttempted ? (
          <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-200 text-sm mb-6">
            You have already attempted this exam. Multiple attempts are not allowed.
          </div>
        ) : (
          <button onClick={startExam} className="btn-primary w-full flex items-center justify-center gap-2 shadow-glow">
            <Maximize size={16} />
            Enter Fullscreen & Start
          </button>
        )}
      </div>
    </div>
  )

  const q = questions[current]

  return (
    <div className="exam-fullscreen overflow-y-auto">
      {/* Violation alert */}
      {lastViol && <ViolationAlert violation={lastViol} onDismiss={() => setLastViol(null)} />}

      {/* Header */}
      <header className="sticky top-0 z-20 bg-surface-card/95 backdrop-blur-xl border-b border-surface-border px-6 py-3">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Shield size={18} className="text-brand-400" />
            <span className="font-display font-semibold text-white text-sm hidden sm:block">AI Trial Test</span>
          </div>

          <div className="flex items-center gap-3">
            <ProctoringStatus riskScore={riskScore} violationCount={violations.length} isFullscreen={fullscreen} />
            <ExamTimer remaining={remaining} formatRemaining={formatRemaining} percent={percent} />
          </div>
        </div>
      </header>

      {/* Progress bar */}
      <div className="h-1 bg-surface-border">
        <div
          className="h-full bg-gradient-brand transition-all duration-500"
          style={{ width: `${((current + 1) / questions.length) * 100}%` }}
        />
      </div>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex gap-6">
          {/* Question navigator - sidebar */}
          <aside className="hidden lg:block w-44 flex-shrink-0">
            <div className="card sticky top-24">
              <p className="text-white/40 text-xs font-medium mb-3">Questions</p>
              <div className="grid grid-cols-5 gap-1.5">
                {questions.map((q, i) => (
                  <button
                    key={q._id}
                    onClick={() => setCurrent(i)}
                    className={`w-8 h-8 rounded-lg text-xs font-medium transition-all
                      ${i === current
                        ? 'bg-brand-500 text-white shadow-glow-sm'
                        : answers[q._id] !== undefined
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : 'bg-surface border border-surface-border text-white/40 hover:border-brand-500/30'
                      }`}
                  >{i + 1}</button>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t border-surface-border space-y-1.5">
                <div className="flex items-center gap-2 text-xs text-white/40">
                  <span className="w-3 h-3 rounded bg-brand-500" /> Current
                </div>
                <div className="flex items-center gap-2 text-xs text-white/40">
                  <span className="w-3 h-3 rounded bg-emerald-500/40 border border-emerald-500/30" /> Answered
                </div>
                <div className="flex items-center gap-2 text-xs text-white/40">
                  <span className="w-3 h-3 rounded bg-surface border border-surface-border" /> Skipped
                </div>
              </div>
            </div>
          </aside>

          {/* Question area */}
          <div className="flex-1 min-w-0">
            {q && (
              <QuestionCard
                key={q._id}
                question={q}
                index={current}
                selected={answers[q._id] ?? -1}
                onSelect={idx => handleSelect(q._id, idx)}
              />
            )}

            {/* Navigation */}
            <div className="flex items-center justify-between mt-4">
              <button
                onClick={() => setCurrent(c => Math.max(0, c - 1))}
                disabled={current === 0}
                className="btn-secondary flex items-center gap-2 disabled:opacity-30"
              >
                <ChevronLeft size={16} /> Previous
              </button>

              <span className="text-white/40 text-sm font-mono">
                {current + 1} / {questions.length}
              </span>

              {current < questions.length - 1 ? (
                <button
                  onClick={() => setCurrent(c => c + 1)}
                  className="btn-secondary flex items-center gap-2"
                >
                  Next <ChevronRight size={16} />
                </button>
              ) : (
                <button
                  onClick={() => handleSubmit(false)}
                  disabled={submitting}
                  className="btn-primary flex items-center gap-2 shadow-glow"
                >
                  {submitting ? <Spinner size="sm" /> : <Send size={15} />}
                  {submitting ? 'Submitting…' : 'Submit Exam'}
                </button>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
