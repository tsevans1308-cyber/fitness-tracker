import { useState } from 'react'
import { useDailyLogs } from '../hooks/useDailyLog'
import { useLifts } from '../hooks/useLifts'
import { LIFT_NAMES } from '../lib/supabase'
import {
  ResponsiveContainer, LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, Legend,
} from 'recharts'
import { format, parseISO, getISOWeek, getISOWeekYear, subDays } from 'date-fns'
import s from './MetricsDashboard.module.css'

const TOOLTIP = {
  contentStyle: { background: '#1a1d27', border: '1px solid #2e3347', borderRadius: 6, color: '#e8eaf6', fontSize: 12 },
}

// ── Chart 1: Weight Trend ────────────────────────────────────────────────────
function WeightChart({ logs }) {
  const [range, setRange] = useState('4w')

  const cutoff = range === '2w' ? subDays(new Date(), 14)
    : range === '4w' ? subDays(new Date(), 28)
    : new Date('2000-01-01')

  const data = logs
    .filter(l => l.weight_kg && new Date(l.date + 'T12:00:00') >= cutoff)
    .map(l => ({ date: l.date, weight: l.weight_kg, label: format(parseISO(l.date), 'MMM d') }))
    .reverse()

  const avg = data.length
    ? +(data.reduce((a, b) => a + b.weight, 0) / data.length).toFixed(1)
    : null

  return (
    <div className={s.chart}>
      <div className={s.chartHeader}>
        <h2 className={s.chartTitle}>Weight Trend</h2>
        <div className={s.rangeGroup}>
          {['2w', '4w', 'all'].map(r => (
            <button key={r} className={`${s.rangeBtn} ${range === r ? s.rangeBtnActive : ''}`} onClick={() => setRange(r)}>
              {r === '2w' ? '2 Weeks' : r === '4w' ? '4 Weeks' : 'All'}
            </button>
          ))}
        </div>
      </div>
      {data.length === 0 ? (
        <div className={s.empty}>No weight data in this range</div>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={data} margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
            <CartesianGrid stroke="#2e3347" strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="label" tick={{ fill: '#7b82a8', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis domain={['auto', 'auto']} tick={{ fill: '#7b82a8', fontSize: 11 }} axisLine={false} tickLine={false} width={36} />
            {avg && <ReferenceLine y={avg} stroke="#f0b840" strokeDasharray="4 4" label={{ value: `Avg ${avg}`, fill: '#f0b840', fontSize: 11, position: 'insideTopRight' }} />}
            <Tooltip {...TOOLTIP} formatter={(v) => [`${v} kg`, 'Weight']} />
            <Line type="monotone" dataKey="weight" stroke="#6c63ff" strokeWidth={2} dot={{ fill: '#6c63ff', r: 3 }} activeDot={{ r: 5 }} />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}

// ── Chart 2: Macro Consistency ───────────────────────────────────────────────
function MacroConsistencyChart({ logs }) {
  const [view, setView] = useState('week')

  // A day "hits" if actual macros are within 10% of target for protein (key macro)
  function hitsMacros(log) {
    if (!log.macro_target_p || !log.macro_actual_p) return null
    const pHit = Math.abs(log.macro_actual_p - log.macro_target_p) / log.macro_target_p <= 0.10
    const cHit = !log.macro_target_c || !log.macro_actual_c
      || Math.abs(log.macro_actual_c - log.macro_target_c) / log.macro_target_c <= 0.10
    return pHit && cHit
  }

  if (view === 'day') {
    const data = logs.slice(0, 28).map(l => {
      const hit = hitsMacros(l)
      return {
        label: format(parseISO(l.date), 'MMM d'),
        hit: hit === null ? null : hit ? 1 : 0,
        color: hit === null ? '#2e3347' : hit ? '#4caf85' : '#e05c5c',
      }
    }).reverse()

    return (
      <div className={s.chart}>
        <div className={s.chartHeader}>
          <h2 className={s.chartTitle}>Macro Consistency</h2>
          <div className={s.rangeGroup}>
            <button className={`${s.rangeBtn} ${view === 'week' ? s.rangeBtnActive : ''}`} onClick={() => setView('week')}>Weekly</button>
            <button className={`${s.rangeBtn} ${view === 'day' ? s.rangeBtnActive : ''}`} onClick={() => setView('day')}>Daily</button>
          </div>
        </div>
        <div className={s.dayGrid}>
          {data.map((d, i) => (
            <div key={i} className={s.dayCell} style={{ background: d.color }} title={d.label}>
              <span className={s.dayCellLabel}>{d.label.split(' ')[1]}</span>
            </div>
          ))}
        </div>
      </div>
    )
  }

  // Weekly view
  const weekMap = {}
  for (const l of logs) {
    const d = parseISO(l.date)
    const key = `${getISOWeekYear(d)}-W${String(getISOWeek(d)).padStart(2, '0')}`
    if (!weekMap[key]) weekMap[key] = { key, total: 0, hit: 0, tracked: 0 }
    const h = hitsMacros(l)
    weekMap[key].total++
    if (h !== null) { weekMap[key].tracked++; if (h) weekMap[key].hit++ }
  }

  const weekData = Object.values(weekMap)
    .sort((a, b) => a.key.localeCompare(b.key))
    .slice(-12)
    .map(w => ({
      label: w.key.split('-')[1],
      pct: w.tracked ? Math.round((w.hit / w.tracked) * 100) : 0,
      color: w.tracked === 0 ? '#2e3347' : w.hit / w.tracked >= 0.8 ? '#4caf85' : w.hit / w.tracked >= 0.6 ? '#f0b840' : '#e05c5c',
    }))

  return (
    <div className={s.chart}>
      <div className={s.chartHeader}>
        <h2 className={s.chartTitle}>Macro Consistency %</h2>
        <div className={s.rangeGroup}>
          <button className={`${s.rangeBtn} ${view === 'week' ? s.rangeBtnActive : ''}`} onClick={() => setView('week')}>Weekly</button>
          <button className={`${s.rangeBtn} ${view === 'day' ? s.rangeBtnActive : ''}`} onClick={() => setView('day')}>Daily</button>
        </div>
      </div>
      {weekData.length === 0 ? (
        <div className={s.empty}>Log meals with macro targets to see consistency</div>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={weekData} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid stroke="#2e3347" strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="label" tick={{ fill: '#7b82a8', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis domain={[0, 100]} tick={{ fill: '#7b82a8', fontSize: 11 }} axisLine={false} tickLine={false} width={30} unit="%" />
            <ReferenceLine y={80} stroke="#4caf85" strokeDasharray="4 4" />
            <Tooltip {...TOOLTIP} formatter={(v) => [`${v}%`, 'Days hitting macros']} />
            <Bar dataKey="pct" name="% on target" radius={[4, 4, 0, 0]}>
              {weekData.map((entry, i) => (
                <rect key={i} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}

// ── Chart 3: Strength Trends ─────────────────────────────────────────────────
function StrengthChart({ liftHistory }) {
  const liftKeys = Object.keys(LIFT_NAMES)
  const [selected, setSelected] = useState(liftKeys[0])

  const data = liftHistory(selected).map(d => ({
    ...d,
    label: format(parseISO(d.date), 'MMM d'),
  }))

  return (
    <div className={s.chart}>
      <div className={s.chartHeader}>
        <h2 className={s.chartTitle}>Strength Trends</h2>
        <select
          className={s.liftSelect}
          value={selected}
          onChange={e => setSelected(e.target.value)}
        >
          {liftKeys.map(k => (
            <option key={k} value={k}>{LIFT_NAMES[k]}</option>
          ))}
        </select>
      </div>
      {data.length === 0 ? (
        <div className={s.empty}>No lift data yet</div>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={data} margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
            <CartesianGrid stroke="#2e3347" strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="label" tick={{ fill: '#7b82a8', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#7b82a8', fontSize: 11 }} axisLine={false} tickLine={false} width={36} />
            <Tooltip {...TOOLTIP} formatter={(v, name) => [name === 'weight' ? `${v} kg` : v, name === 'weight' ? 'Weight' : 'Volume']} />
            <Legend wrapperStyle={{ fontSize: 12, color: '#7b82a8' }} />
            <Line type="monotone" dataKey="weight" name="Weight (kg)" stroke="#6c63ff" strokeWidth={2} dot={{ fill: '#6c63ff', r: 3 }} activeDot={{ r: 5 }} />
            <Line type="monotone" dataKey="volume" name="Volume" stroke="#4caf85" strokeWidth={1.5} strokeDasharray="4 2" dot={false} />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}

// ── Main ────────────────────────────────────────────────────────────────────
export default function MetricsDashboard() {
  const { logs, loading } = useDailyLogs(120)
  const { liftHistory } = useLifts()

  if (loading) return <div className={s.loading}>Loading…</div>

  return (
    <div className={s.page}>
      <h1 className={s.title}>Metrics</h1>
      <WeightChart logs={logs} />
      <MacroConsistencyChart logs={logs} />
      <StrengthChart liftHistory={liftHistory} />
    </div>
  )
}
