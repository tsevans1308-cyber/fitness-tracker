import { useCheckins } from '../hooks/useCheckins'
import { useLifts } from '../hooks/useLifts'
import { getISOWeek, getISOWeekYear, parseISO, format, startOfISOWeek, endOfISOWeek } from 'date-fns'
import s from './WeeklySummary.module.css'

function avg(arr) {
  const v = arr.filter(x => x != null)
  return v.length ? +(v.reduce((a, b) => a + b, 0) / v.length).toFixed(1) : null
}

function rag(val, good, amber) {
  if (val == null) return ''
  if (val >= good) return s.green
  if (val >= amber) return s.yellow
  return s.red
}

export default function WeeklySummary() {
  const { checkins, loading } = useCheckins(120)
  const { lifts } = useLifts()

  if (loading) return <div className={s.loading}>Loading…</div>

  const weekMap = {}
  for (const c of checkins) {
    const d = parseISO(c.date)
    const key = `${getISOWeekYear(d)}-W${String(getISOWeek(d)).padStart(2, '0')}`
    if (!weekMap[key]) weekMap[key] = { key, date: d, checkins: [] }
    weekMap[key].checkins.push(c)
  }

  const weeks = Object.values(weekMap).sort((a, b) => b.key.localeCompare(a.key))

  function getKeyLift(weekCheckins, liftName) {
    const dates = weekCheckins.map(c => c.date)
    const liftRows = lifts.filter(l => dates.includes(l.checkin_date) && l.lift_name === liftName)
    if (!liftRows.length) return null
    const best = liftRows.reduce((a, b) => b.weight_kg > a.weight_kg ? b : a)
    return `${best.weight_kg} × ${best.sets} × ${best.reps}`
  }

  return (
    <div className={s.page}>
      <h1 className={s.title}>Weekly Summary</h1>

      {weeks.map((w, wi) => {
        const cs = w.checkins
        const sessions = cs.filter(c => c.trained).length
        const weekLabel = `${format(startOfISOWeek(w.date), 'MMM d')} – ${format(endOfISOWeek(w.date), 'MMM d')}`

        const weightAvg = avg(cs.map(c => c.weight_kg))
        const sleepAvg = avg(cs.map(c => c.sleep_score))
        const calAvg = avg(cs.map(c => c.calories))
        const protAvg = avg(cs.map(c => c.protein_g))
        const energyAvg = avg(cs.map(c => c.energy_level))

        const prevWeek = weeks[wi + 1]
        const prevWeight = prevWeek ? avg(prevWeek.checkins.map(c => c.weight_kg)) : null
        const weightDiff = weightAvg && prevWeight ? +(weightAvg - prevWeight).toFixed(2) : null

        return (
          <div key={w.key} className={s.week}>
            <div className={s.weekHeader}>
              <span className={s.weekLabel}>{w.key}</span>
              <span className={s.weekDates}>{weekLabel}</span>
              <span className={s.sessions}>{sessions}/5 sessions</span>
            </div>

            <div className={s.row}>
              <div className={s.col}>
                <div className={s.colLabel}>Weight</div>
                <div className={s.colVal}>{weightAvg ?? '—'} kg</div>
                {weightDiff != null && (
                  <div className={`${s.colSub} ${weightDiff < 0 ? s.green : weightDiff > 0.5 ? s.red : s.yellow}`}>
                    {weightDiff > 0 ? '+' : ''}{weightDiff} kg
                  </div>
                )}
              </div>
              <div className={s.col}>
                <div className={s.colLabel}>Sleep</div>
                <div className={`${s.colVal} ${rag(sleepAvg, 75, 60)}`}>{sleepAvg ?? '—'}</div>
              </div>
              <div className={s.col}>
                <div className={s.colLabel}>Calories</div>
                <div className={s.colVal}>{calAvg ?? '—'} kcal</div>
              </div>
              <div className={s.col}>
                <div className={s.colLabel}>Protein</div>
                <div className={s.colVal}>{protAvg ?? '—'} g</div>
              </div>
              <div className={s.col}>
                <div className={s.colLabel}>Energy</div>
                <div className={`${s.colVal} ${rag(energyAvg, 7, 5)}`}>{energyAvg ?? '—'}/10</div>
              </div>
            </div>

            <div className={s.liftsRow}>
              {[
                { key: 'incline_smith', label: 'Incline Smith' },
                { key: 'tbar_row', label: 'T-Bar Row' },
                { key: 'pendulum_squat', label: 'Pendulum Squat' },
              ].map(l => {
                const val = getKeyLift(cs, l.key)
                return (
                  <div key={l.key} className={s.liftCell}>
                    <div className={s.colLabel}>{l.label}</div>
                    <div className={s.liftVal}>{val ?? '—'}</div>
                  </div>
                )
              })}
            </div>
          </div>
        )
      })}

      {weeks.length === 0 && (
        <div className={s.empty}>No data yet. Start logging check-ins.</div>
      )}
    </div>
  )
}
