import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, CartesianGrid, Legend,
} from 'recharts'

const COLORS = { low: '#10b981', medium: '#f59e0b', high: '#ef4444' }
const PALETTE = ['#6366f1','#8b5cf6','#06b6d4','#10b981','#f59e0b','#ef4444','#ec4899','#84cc16']

const TooltipStyle = {
  contentStyle: { background: '#15152a', border: '1px solid #1e1e38', borderRadius: 10, color: '#e0e7ff', fontFamily: 'DM Sans' },
  cursor:       { fill: 'rgba(99,102,241,0.08)' },
}

export const RiskPieChart = ({ data = [] }) => {
  const formatted = data.map(d => ({ name: d._id?.toUpperCase() || 'LOW', value: d.count, color: COLORS[d._id] || '#6366f1' }))
  return (
    <div className="card">
      <h3 className="font-display font-semibold text-white mb-4">Risk Distribution</h3>
      {formatted.length === 0 ? (
        <div className="h-48 flex items-center justify-center text-white/30 text-sm">No data yet</div>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie data={formatted} cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={3} dataKey="value">
              {formatted.map((e, i) => <Cell key={i} fill={e.color} />)}
            </Pie>
            <Tooltip {...TooltipStyle} />
            <Legend formatter={v => <span className="text-white/70 text-xs">{v}</span>} />
          </PieChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}

export const ViolationTrendChart = ({ data = [] }) => {
  const formatted = data.map(d => ({ date: d._id?.slice(5) || '', count: d.count }))
  return (
    <div className="card">
      <h3 className="font-display font-semibold text-white mb-4">7-Day Violation Trend</h3>
      {formatted.length === 0 ? (
        <div className="h-48 flex items-center justify-center text-white/30 text-sm">No data yet</div>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={formatted}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e1e38" />
            <XAxis dataKey="date" tick={{ fill: '#ffffff50', fontSize: 11 }} />
            <YAxis tick={{ fill: '#ffffff50', fontSize: 11 }} />
            <Tooltip {...TooltipStyle} />
            <Line type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={2} dot={{ fill: '#6366f1', r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}

export const ViolationTypeChart = ({ data = [] }) => {
  const formatted = data.slice(0, 6).map((d, i) => ({
    type: d._id?.replace(/_/g, ' ') || '',
    count: d.count,
    fill: PALETTE[i],
  }))
  return (
    <div className="card">
      <h3 className="font-display font-semibold text-white mb-4">Violation Types</h3>
      {formatted.length === 0 ? (
        <div className="h-48 flex items-center justify-center text-white/30 text-sm">No data yet</div>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={formatted} layout="vertical" margin={{ left: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e1e38" horizontal={false} />
            <XAxis type="number" tick={{ fill: '#ffffff50', fontSize: 11 }} />
            <YAxis type="category" dataKey="type" tick={{ fill: '#ffffff70', fontSize: 11 }} width={110} />
            <Tooltip {...TooltipStyle} />
            <Bar dataKey="count" radius={[0, 6, 6, 0]}>
              {formatted.map((e, i) => <Cell key={i} fill={e.fill} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
