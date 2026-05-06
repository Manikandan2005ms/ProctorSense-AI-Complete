import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  RadialBarChart, RadialBar, Legend,
} from 'recharts'

const TooltipStyle = {
  contentStyle: { background: '#15152a', border: '1px solid #1e1e38', borderRadius: 10, color: '#e0e7ff', fontFamily: 'DM Sans', fontSize: 12 },
}

export const ScoreAreaChart = ({ results = [] }) => {
  const data = results.slice(0, 20).reverse().map((r, i) => ({
    name: `#${i + 1}`,
    score: r.percentage,
    correct: r.correct,
    wrong: r.wrong,
  }))

  return (
    <div className="card">
      <h3 className="font-display font-semibold text-white mb-4">Score Trend</h3>
      {data.length === 0 ? (
        <div className="h-48 flex items-center justify-center text-white/30 text-sm">No results yet</div>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={data}>
            <defs>
              <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#6366f1" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e1e38" />
            <XAxis dataKey="name" tick={{ fill: '#ffffff40', fontSize: 11 }} />
            <YAxis domain={[0, 100]} tick={{ fill: '#ffffff40', fontSize: 11 }} unit="%" />
            <Tooltip {...TooltipStyle} formatter={v => [`${v}%`, 'Score']} />
            <Area type="monotone" dataKey="score" stroke="#6366f1" strokeWidth={2} fill="url(#scoreGrad)" dot={{ fill: '#6366f1', r: 3 }} />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}

export const GradeRadialChart = ({ results = [] }) => {
  const grades = { 'A+': 0, 'A': 0, 'B+': 0, 'B': 0, 'C': 0, 'D': 0, 'F': 0 }
  results.forEach(r => { if (grades[r.grade] !== undefined) grades[r.grade]++ })

  const data = Object.entries(grades)
    .filter(([, v]) => v > 0)
    .map(([name, value], i) => ({
      name, value,
      fill: ['#6366f1','#8b5cf6','#06b6d4','#10b981','#f59e0b','#ef4444','#ec4899'][i],
    }))

  return (
    <div className="card">
      <h3 className="font-display font-semibold text-white mb-4">Grade Distribution</h3>
      {data.length === 0 ? (
        <div className="h-48 flex items-center justify-center text-white/30 text-sm">No results yet</div>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <RadialBarChart cx="50%" cy="50%" innerRadius="20%" outerRadius="90%" data={data}>
            <RadialBar dataKey="value" cornerRadius={4} />
            <Legend iconSize={10} formatter={v => <span className="text-white/60 text-xs">{v}</span>} />
            <Tooltip {...TooltipStyle} />
          </RadialBarChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
