import { LIFT_NAMES } from '../lib/supabase'
import s from './PRBoard.module.css'

export default function PRBoard({ prs }) {
  return (
    <div className={s.board}>
      <h3 className={s.title}>PR Board</h3>
      <div className={s.grid}>
        {Object.entries(LIFT_NAMES).map(([key, name]) => {
          const pr = prs[key]
          return (
            <div key={key} className={s.row}>
              <div className={s.lift}>{name}</div>
              <div className={s.stats}>
                <span className={s.stat}>
                  <span className={s.val}>{pr?.best_weight_kg ?? '—'}</span>
                  <span className={s.unit}> kg</span>
                </span>
                <span className={s.sep}>·</span>
                <span className={s.stat}>
                  <span className={s.val}>{pr?.best_volume ?? '—'}</span>
                  <span className={s.unit}> vol</span>
                </span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
