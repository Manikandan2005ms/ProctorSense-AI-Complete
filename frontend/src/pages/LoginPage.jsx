import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Shield, Zap, Lock } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuthStore } from '../store/authStore'
import { Spinner } from '../components/ui/Spinner'

export default function LoginPage() {
  const [mode,     setMode]     = useState('login')  // 'login' | 'register'
  const [form,     setForm]     = useState({ name: '', email: '', password: '' })
  const [showPass, setShowPass] = useState(false)
  const { login, register, loading, isAdmin } = useAuthStore()
  const navigate = useNavigate()

  const handle = async (e) => {
    e.preventDefault()
    try {
      if (mode === 'login') {
        const data = await login(form.email, form.password)
        toast.success(`Welcome back, ${data.user.name}!`)
        navigate(data.user.role === 'admin' ? '/admin' : '/dashboard', { replace: true })
      } else {
        if (!form.name.trim()) return toast.error('Name is required')
        const data = await register(form.name, form.email, form.password)
        toast.success('Account created!')
        navigate('/dashboard', { replace: true })
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong')
    }
  }

  return (
    <div className="min-h-screen mesh-bg flex items-center justify-center p-4">
      {/* Background orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-brand-500/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-500/8 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-md animate-slide-up">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-brand shadow-glow mb-4">
            <Shield size={28} className="text-white" />
          </div>
          <h1 className="font-display text-2xl font-bold text-white">ProctorSense <span className="text-brand-400">AI</span></h1>
          <p className="text-white/40 text-sm mt-1 font-sans">Privacy-Aware Online Exam Proctoring</p>
        </div>

        {/* Card */}
        <div className="glass rounded-2xl p-8 shadow-glow-lg border border-surface-border">
          {/* Tabs */}
          <div className="flex rounded-xl bg-surface p-1 mb-6 border border-surface-border">
            {['login', 'register'].map(m => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all duration-200 capitalize
                  ${mode === m ? 'bg-brand-500 text-white shadow-glow-sm' : 'text-white/40 hover:text-white'}`}
              >
                {m === 'login' ? 'Sign In' : 'Register'}
              </button>
            ))}
          </div>

          <form onSubmit={handle} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="text-white/60 text-sm block mb-1.5">Full Name</label>
                <input
                  type="text" placeholder="Your full name" required
                  value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  className="input-field"
                />
              </div>
            )}

            <div>
              <label className="text-white/60 text-sm block mb-1.5">Email</label>
              <input
                type="email" placeholder="you@example.com" required
                value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                className="input-field"
              />
            </div>

            <div>
              <label className="text-white/60 text-sm block mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'} placeholder="••••••••" required
                  value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  className="input-field pr-11"
                />
                <button type="button" onClick={() => setShowPass(p => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/70 transition-colors">
                  {showPass ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 mt-2">
              {loading ? <Spinner size="sm" /> : <Lock size={15} />}
              {loading ? 'Please wait…' : mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          {/* Demo credentials */}
          <div className="mt-6 pt-5 border-t border-surface-border">
            <p className="text-white/30 text-xs text-center mb-3">Demo Credentials</p>
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: 'Admin', email: 'admin@proctorsense.ai', pass: 'Admin@123' },
                { label: 'Student', email: 'student@test.com', pass: 'Student@123' },
              ].map(({ label, email, pass }) => (
                <button
                  key={label}
                  onClick={() => { setMode('login'); setForm({ name: '', email, password: pass }) }}
                  className="flex flex-col items-center gap-0.5 p-3 rounded-xl border border-surface-border hover:border-brand-500/40 hover:bg-surface-hover transition-all"
                >
                  <span className="text-brand-400 text-xs font-medium">{label}</span>
                  <span className="text-white/30 text-xs truncate w-full text-center">{email}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Features strip */}
        <div className="flex items-center justify-center gap-6 mt-6">
          {[
            { icon: Shield, label: 'Privacy First' },
            { icon: Zap,    label: 'Event-Based' },
            { icon: Lock,   label: 'JWT Secured' },
          ].map(({ icon: Icon, label }) => (
            <div key={label} className="flex items-center gap-1.5 text-white/30 text-xs">
              <Icon size={12} className="text-brand-500/60" />
              {label}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
