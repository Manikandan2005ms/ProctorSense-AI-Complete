import { CheckCircle2, Circle } from 'lucide-react'

export const QuestionCard = ({ question, index, selected, onSelect, showResult = false }) => {
  const letters = ['A', 'B', 'C', 'D']

  return (
    <div className="card animate-slide-up">
      {/* Question header */}
      <div className="flex items-start gap-3 mb-6">
        <span className="flex-shrink-0 w-8 h-8 rounded-lg bg-brand-500/20 border border-brand-500/30 flex items-center justify-center text-brand-400 font-display font-semibold text-sm">
          {index + 1}
        </span>
        <p className="text-white font-sans text-base leading-relaxed">{question.text}</p>
      </div>

      {/* Options */}
      <div className="space-y-3">
        {question.options.map((option, i) => {
          const isSelected = selected === i
          const isCorrect  = showResult && i === question.answer
          const isWrong    = showResult && isSelected && i !== question.answer

          return (
            <button
              key={i}
              onClick={() => !showResult && onSelect(i)}
              disabled={showResult}
              className={`w-full flex items-center gap-3 p-4 rounded-xl border text-left transition-all duration-200 group
                ${isCorrect  ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300' :
                  isWrong    ? 'bg-red-500/10     border-red-500/40     text-red-300' :
                  isSelected ? 'bg-brand-500/15   border-brand-500/50   text-white shadow-glow-sm' :
                               'bg-surface border-surface-border text-white/70 hover:border-brand-500/30 hover:bg-surface-hover hover:text-white'}
              `}
            >
              <span className={`flex-shrink-0 w-7 h-7 rounded-lg border flex items-center justify-center text-xs font-medium transition-colors
                ${isCorrect  ? 'border-emerald-500/50 bg-emerald-500/20 text-emerald-300' :
                  isWrong    ? 'border-red-500/50     bg-red-500/20     text-red-300' :
                  isSelected ? 'border-brand-500      bg-brand-500      text-white' :
                               'border-surface-border text-white/40 group-hover:border-brand-500/40'}
              `}>
                {letters[i]}
              </span>
              <span className="flex-1 font-sans text-sm leading-relaxed">{option}</span>
              {isCorrect && <CheckCircle2 size={18} className="text-emerald-400 flex-shrink-0" />}
              {isWrong   && <Circle size={18}      className="text-red-400 flex-shrink-0" />}
            </button>
          )
        })}
      </div>
    </div>
  )
}
