import { useCheckins } from '../hooks/useCheckins'
import { PHASES, PHASE_MACROS, getCurrentPhase } from '../lib/supabase'
import { format, parseISO, differenceInDays } from 'date-fns'
import s from './PhaseTracker.module.css'

export default function PhaseTracker() {
  const { checkins } = useCheckins(90)
  const currentPhase = getCurrentPhase()

  const latestWeight = checkins.find(c => c.weight_kg)?.weight_kg || null

  return (
    <div className={s.page}>
      <h1 className={s.title}>Phase Tracker</h1>

      <div className={s.phaseList}>
        {Object.entries(PHASES).map(([num, phase]) => {
          const n = Number(num)
          const isActive = n === currentPhase
          const start = parseISO(phase.startDate)
          const end = parseISO(phase.endDate)
          const totalDays = differenceInDays(end, start)
          const today = new Date()
          const elapsed = Math.max(0, Math.min(totalDays, differenceInDays(today, start)))
          const pct = Math.round((elapsed / totalDays) * 100)
          const isPast = today > end

          const macros = PHASE_MACROS[n]

          // Weight progress toward goal
          const weightPct = latestWeight && isActive
            ? Math.max(0, Math.min(100, Math.round(
                ((latestWeight - phase.goalWeight) / (85 - phase.goalWeight)) * 100
              )))
            : null

          return (
            <div key={n} className={`${s.card} ${isActive ? s.active : ''} ${isPast ? s.past : ''}`}>
              <div className={s.cardHeader}>
                <div>
                  <span className={`${s.badge} ${isActive ? s.badgeActive : ''}`}>
                    Phase {n}{isActive ? ' — Current' : isPast ? ' — Complete' : ' — Upcoming'}
                  </span>
                  <div className={s.cardTitle}>{phase.label.split('—')[1]?.trim() || phase.label}</div>
                </div>
                <div className={s.dates}>
                  {format(start, 'MMM d')} – {format(end, 'MMM d, yyyy')}
                </div>
              </div>

              {/* Timeline bar */}
              <div className={s.barLabel}>
                <span>{isPast ? 'Completed' : isActive ? `Day ${elapsed} of ${totalDays}` : 'Not started'}</span>
                <span>{isPast ? '100%' : `${pct}%`}</span>
              </div>
              <div className={s.barBg}>
                <div
                  className={s.barFill}
                  style={{ width: `${isPast ? 100 : pct}%`, background: isActive ? 'var(--accent)' : isPast ? 'var(--green)' : 'var(--border)' }}
                />
              </div>

              {/* Goals */}
              <div className={s.goals}>
                <div className={s.goal}>
                  <span className={s.goalLabel}>Goal Weight</span>
                  <span className={s.goalVal}>{phase.goalWeight} kg</span>
                  {isActive && latestWeight && (
                    <span className={s.goalCurrent}>{latestWeight} kg now</span>
                  )}
                </div>
                <div className={s.goal}>
                  <span className={s.goalLabel}>Goal BF%</span>
                  <span className={s.goalVal}>{phase.goalBf}%</span>
                </div>
              </div>

              {/* Macro targets */}
              <div className={s.macros}>
                <div className={s.macroGroup}>
                  <div className={s.macroGroupLabel}>Training Day</div>
                  <div className={s.macroRow}>
                    <span className={s.macroVal}>{macros.training.p}P</span>
                    <span className={s.macroVal}>{macros.training.c}C</span>
                    <span className={s.macroVal}>{macros.training.f}F</span>
                    <span className={s.macroKcal}>
                      {macros.training.p * 4 + macros.training.c * 4 + macros.training.f * 9} kcal
                    </span>
                  </div>
                </div>
                <div className={s.macroGroup}>
                  <div className={s.macroGroupLabel}>Rest Day</div>
                  <div className={s.macroRow}>
                    <span className={s.macroVal}>{macros.rest.p}P</span>
                    <span className={s.macroVal}>{macros.rest.c}C</span>
                    <span className={s.macroVal}>{macros.rest.f}F</span>
                    <span className={s.macroKcal}>
                      {macros.rest.p * 4 + macros.rest.c * 4 + macros.rest.f * 9} kcal
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
