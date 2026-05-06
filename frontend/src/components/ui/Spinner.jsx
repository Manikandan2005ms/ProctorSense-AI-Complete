export const Spinner = ({ size = 'md', className = '' }) => {
  const sizes = { sm: 'w-4 h-4', md: 'w-7 h-7', lg: 'w-12 h-12' }
  return (
    <div className={`${sizes[size]} border-2 border-brand-500/30 border-t-brand-500 rounded-full animate-spin ${className}`} />
  )
}

export const FullPageSpinner = () => (
  <div className="min-h-screen mesh-bg flex items-center justify-center">
    <div className="flex flex-col items-center gap-4">
      <Spinner size="lg" />
      <p className="text-white/40 text-sm font-sans">Loading ProctorSense…</p>
    </div>
  </div>
)
