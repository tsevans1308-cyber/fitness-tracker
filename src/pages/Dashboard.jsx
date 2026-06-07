import { useCheckins } from '../hooks/useCheckins'
import { usePRs } from '../hooks/usePRs'
import StatCard from '../components/StatCard'
import PRBoard from '../components/PRBoard'
import { getCurrentPhase, PHASES } from '../lib/supabase'
import s from './Dashboard.module.css'

// Repeating Lower → Push → Pull cycle
const SPLIT = ['Lower', 'Push', 'Pull', 'Lower', 'Push']

export default function Dashboard() {
  const { checkins, loading, rollingAvg, getStreak, getFatigueFlags } = useCheckins()
  const { prs } = usePRs()

  const phase = getCurrentPhase()
  const phaseInfo = PHASES[phase]
  const streak = getStreak()
  const flags = getFatigueFlags()

  const thisWeekStart = (() => {
    const d = new Date()
    d.setDate(d.getDate() - d.getDay() + 1)
    d.setHours(0, 0, 0, 0)
    return d
  })()

  const thisWeekCheckins = checkins.filter(c => new Date(c.date + 'T12:00:00') >= thisWeekStart)
  const trainedDays = thisWeekCheckins.filter(c => c.trained)
  const sessionsThisWeek = trainedDays.length

  const lastEntry = checkins[0]
  const weightTrend = (() => {
    if (checkins.length < 8) return null
    const prev7 = checkins.slice(1, 8).map(c => c.weight_kg).filter(v => v != null)
    const curr7 = checkins.slice(0, 7).map(c => c.weight_kg).filter(v => v != null)
    if (!prev7.length || !curr7.length) return null
    const p = prev7.reduce((a, b) => a + b, 0) / prev7.length
    const c = curr7.reduce((a, b) => a + b, 0) / curr7.length
    return +(c - p).toFixed(2)
  })()

  if (loading) return <div className={s.loading}>Loading…</div>

  return (
    <div className={s.page}>
      <div className={s.header}>
        <div>
          <h1 className={s.title}>Dashboard</h1>
          <p className={s.sub}>{lastEntry ? `Last logged: ${lastEntry.date}` : 'No entries yet'}</p>
        </div>
        <div className={`${s.phaseBadge} ${s[`phase${phase}`]}`} title={phaseInfo.focus}>{phaseInfo.label}</div>
      </div>

      {flags.length > 0 && (
        <div className={s.fatigue}>
          <span className={s.fatigueIcon}>⚠</span>
          <div>
            <strong>Fatigue detected</strong>
            <ul>{flags.map(f => <li key={f}>{f}</li>)}</ul>
          </div>
        </div>
      )}

      <section className={s.section}>
        <h2 className={s.sectionTitle}>7-Day Rolling Averages</h2>
        <div className={s.cards}>
          <StatCard label="Body Weight" value={rollingAvg.weight} unit="kg"
            sub={weightTrend != null ? `${weightTrend > 0 ? '+' : ''}${weightTrend} kg vs prev week` : undefined} />
          <StatCard label="Sleep Score" value={rollingAvg.sleep}
            color={rollingAvg.sleep == null ? undefined : rollingAvg.sleep >= 75 ? 'green' : rollingAvg.sleep >= 60 ? 'yellow' : 'red'} />
          <StatCard label="Calories" value={rollingAvg.calories} unit="kcal" />
          <StatCard label="Protein" value={rollingAvg.protein} unit="g" />
          <StatCard label="Energy" value={rollingAvg.energy} unit="/10"
            color={rollingAvg.energy == null ? undefined : rollingAvg.energy >= 7 ? 'green' : rollingAvg.energy >= 5 ? 'yellow' : 'red'} />
          <StatCard label="Streak" value={streak} unit="days" color={streak >= 5 ? 'green' : undefined} />
        </div>
      </section>

      <section className={s.section}>
        <h2 className={s.sectionTitle}>This Week — {sessionsThisWeek}/5 sessions</h2>
        <div className={s.split}>
          {SPLIT.map((day, i) => {
            const done = trainedDays.find(c => c.session_type === day)
            return (
              <div key={i} className={`${s.splitDay} ${done ? s.done : ''}`}>
                <span className={s.dayType}>{day}</span>
                {done && <span className={s.tick}>✓</span>}
              </div>
            )
          })}
        </div>
      </section>

      <section className={s.section}>
        <PRBoard prs={prs} />
      </section>
    </div>
  )
}
