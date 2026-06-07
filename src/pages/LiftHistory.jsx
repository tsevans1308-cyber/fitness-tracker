import { useState } from 'react'
import { useLifts } from '../hooks/useLifts'
import { usePRs } from '../hooks/usePRs'
import LiftChart from '../components/LiftChart'
import PRBoard from '../components/PRBoard'
import { LIFT_NAMES } from '../lib/supabase'
import s from './LiftHistory.module.css'

const LIFTS = Object.keys(LIFT_NAMES)

export default function LiftHistory() {
  const [active, setActive] = useState(LIFTS[0])
  const { liftHistory, loading } = useLifts()
  const { prs } = usePRs()

  const data = liftHistory(active)

  if (loading) return <div className={s.loading}>Loading…</div>

  return (
    <div className={s.page}>
      <h1 className={s.title}>Lift History</h1>

      <PRBoard prs={prs} />

      <div className={s.tabs}>
        {LIFTS.map(k => (
          <button
            key={k}
            className={`${s.tab} ${active === k ? s.activeTab : ''}`}
            onClick={() => setActive(k)}
          >
            {LIFT_NAMES[k]}
          </button>
        ))}
      </div>

      <div className={s.chartBox}>
        <LiftChart data={data} />
      </div>

      {data.length > 0 && (
        <table className={s.table}>
          <thead>
            <tr>
              <th>Date</th>
              <th>Weight (kg)</th>
              <th>Sets</th>
              <th>Reps</th>
              <th>Volume</th>
            </tr>
          </thead>
          <tbody>
            {[...data].reverse().map((row, i) => (
              <tr key={i}>
                <td>{row.date}</td>
                <td className={s.num}>{row.weight}</td>
                <td className={s.num}>{row.sets}</td>
                <td className={s.num}>{row.reps}</td>
                <td className={s.num}>{row.volume}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
