import { useNavigate } from 'react-router-dom'
import { Home, Shield } from 'lucide-react'

export default function NotFoundPage() {
  const navigate = useNavigate()
  return (
    <div className="min-h-screen mesh-bg flex items-center justify-center p-4">
      <div className="text-center animate-slide-up">
        <div className="w-20 h-20 rounded-2xl bg-gradient-brand flex items-center justify-center mx-auto mb-6 shadow-glow">
          <Shield size={36} className="text-white" />
        </div>
        <h1 className="font-display text-8xl font-bold text-brand-500 mb-4">404</h1>
        <p className="text-white text-xl font-semibold mb-2">Page Not Found</p>
        <p className="text-white/40 text-sm mb-8">This page doesn't exist or you don't have access.</p>
        <button onClick={() => navigate('/')} className="btn-primary flex items-center gap-2 mx-auto">
          <Home size={16} /> Go Home
        </button>
      </div>
    </div>
  )
}
