import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend
} from 'recharts'
import { format, parseISO } from 'date-fns'

const tooltipStyle = {
  backgroundColor: '#1a1d27',
  border: '1px solid #2e3347',
  borderRadius: 6,
  color: '#e8eaf6',
  fontSize: 12,
}

export default function LiftChart({ data }) {
  if (!data.length) return <div style={{ color: 'var(--text-muted)', padding: '2rem', textAlign: 'center' }}>No data yet</div>

  const formatted = data.map(d => ({
    ...d,
    dateLabel: format(parseISO(d.date), 'MMM d'),
  }))

  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={formatted} margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
        <CartesianGrid stroke="#2e3347" strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="dateLabel" tick={{ fill: '#7b82a8', fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis yAxisId="w" tick={{ fill: '#7b82a8', fontSize: 11 }} axisLine={false} tickLine={false} width={36} />
        <YAxis yAxisId="v" orientation="right" tick={{ fill: '#7b82a8', fontSize: 11 }} axisLine={false} tickLine={false} width={50} />
        <Tooltip contentStyle={tooltipStyle} />
        <Legend wrapperStyle={{ fontSize: 12, color: '#7b82a8' }} />
        <Line yAxisId="w" type="monotone" dataKey="weight" name="Weight (kg)" stroke="#6c63ff" strokeWidth={2} dot={{ fill: '#6c63ff', r: 3 }} activeDot={{ r: 5 }} />
        <Line yAxisId="v" type="monotone" dataKey="volume" name="Volume" stroke="#4caf85" strokeWidth={2} dot={{ fill: '#4caf85', r: 3 }} activeDot={{ r: 5 }} />
      </LineChart>
    </ResponsiveContainer>
  )
}
