import { useState, useEffect } from 'react'
import { format } from 'date-fns'
import { useDailyLog } from '../hooks/useDailyLog'
import { MEALS, PHASE_MACROS, SUPPLEMENT_ITEMS, getCurrentPhase } from '../lib/supabase'
import s from './MealTracker.module.css'

const today = format(new Date(), 'yyyy-MM-dd')

function MacroBar({ label, actual, target, color }) {
  const pct = target ? Math.min(100, Math.round((actual / target) * 100)) : 0
  const hit = target && Math.abs(actual - target) / target <= 0.10
  return (
    <div className={s.macroBarWrap}>
      <div className={s.macroBarLabel}>
        <span>{label}</span>
        <span style={{ color: hit ? 'var(--green)' : 'var(--text-muted)' }}>{actual}g / {target}g</span>
      </div>
      <div className={s.macroBarBg}>
        <div className={s.macroBarFill} style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  )
}

export default function MealTracker() {
  const [date, setDate] = useState(today)
  const { log, loading, upsert } = useDailyLog(date)

  const phase = getCurrentPhase()
  const [isTraining, setIsTraining] = useState(true)
  const [meals, setMeals] = useState({})   // { breakfast: { eaten: true, p, c, f }, ... }
  const [supps, setSupps] = useState({})   // { bottle1: true, ... }
  const [status, setStatus] = useState(null)

  // Sync from DB when log loads
  useEffect(() => {
    if (log) {
      setIsTraining(log.trained ?? true)
      setMeals(log.meals_json || {})
      setSupps(log.supplements_json || {})
    }
  }, [log])

  // Macro targets from phase
  const targets = PHASE_MACROS[phase]?.[isTraining ? 'training' : 'rest'] || { p: 200, c: 250, f: 55 }

  // Compute running macros from checked meals
  const mealKeys = Object.keys(MEALS).filter(k => isTraining || !MEALS[k].trainingOnly)
  const actuals = mealKeys.reduce(
    (acc, k) => {
      const m = meals[k]
      const defaults = MEALS[k]
      if (m?.eaten) {
        acc.p += m.p ?? defaults.p
        acc.c += m.c ?? defaults.c
        acc.f += m.f ?? defaults.f
      }
      return acc
    },
    { p: 0, c: 0, f: 0 }
  )
  const totalKcal = actuals.p * 4 + actuals.c * 4 + actuals.f * 9

  function toggleMeal(key) {
    setMeals(prev => ({
      ...prev,
      [key]: { ...(prev[key] || {}), eaten: !prev[key]?.eaten }
    }))
  }

  function setMealMacro(key, field, val) {
    setMeals(prev => ({
      ...prev,
      [key]: { ...(prev[key] || { eaten: true }), [field]: val === '' ? undefined : Number(val) }
    }))
  }

  function toggleSupp(key) {
    setSupps(prev => ({ ...prev, [key]: !prev[key] }))
  }

  async function save() {
    setStatus('saving')
    const err = await upsert({
      trained: isTraining,
      meals_json: meals,
      supplements_json: supps,
      macro_actual_p: actuals.p,
      macro_actual_c: actuals.c,
      macro_actual_f: actuals.f,
      macro_target_p: targets.p,
      macro_target_c: targets.c,
      macro_target_f: targets.f,
    })
    setStatus(err ? 'error' : 'saved')
    setTimeout(() => setStatus(null), 2000)
  }

  if (loading) return <div className={s.loading}>Loading…</div>

  return (
    <div className={s.page}>
      <div className={s.header}>
        <h1 className={s.title}>Meal Tracker</h1>
        <input type="date" className={s.datePicker} value={date} onChange={e => setDate(e.target.value)} />
      </div>

      {/* Training toggle */}
      <div className={s.toggleRow}>
        <button
          className={`${s.toggleBtn} ${isTraining ? s.active : ''}`}
          onClick={() => setIsTraining(true)}
        >Training Day</button>
        <button
          className={`${s.toggleBtn} ${!isTraining ? s.active : ''}`}
          onClick={() => setIsTraining(false)}
        >Rest Day</button>
      </div>

      {/* Running macro summary */}
      <div className={s.macroSummary}>
        <div className={s.kcalBadge}>{totalKcal} kcal</div>
        <MacroBar label="Protein" actual={actuals.p} target={targets.p} color="var(--accent)" />
        <MacroBar label="Carbs"   actual={actuals.c} target={targets.c} color="var(--yellow)" />
        <MacroBar label="Fat"     actual={actuals.f} target={targets.f} color="var(--green)" />
      </div>

      {/* Meal list */}
      <div className={s.mealList}>
        {mealKeys.map(key => {
          const def = MEALS[key]
          const m = meals[key] || {}
          const eaten = !!m.eaten
          return (
            <div key={key} className={`${s.mealCard} ${eaten ? s.mealDone : ''}`}>
              <div className={s.mealTop}>
                <button className={s.mealCheck} onClick={() => toggleMeal(key)}>
                  {eaten ? '✓' : ''}
                </button>
                <span className={s.mealText}>
                  <span className={s.mealLabel}>{def.label}</span>
                  <span className={s.mealDetail}>{def.detail}</span>
                </span>
                <span className={s.mealDefaults}>
                  {def.p}P · {def.c}C · {def.f}F
                </span>
              </div>
              {eaten && (
                <div className={s.mealMacros}>
                  {['p', 'c', 'f'].map(macro => (
                    <label key={macro} className={s.macroInput}>
                      <span>{macro.toUpperCase()}g</span>
                      <input
                        type="number" min="0" step="1"
                        placeholder={def[macro]}
                        value={m[macro] ?? ''}
                        onChange={e => setMealMacro(key, macro, e.target.value)}
                      />
                    </label>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Supplements */}
      <div className={s.section}>
        <h2 className={s.sectionTitle}>Supplements</h2>
        <div className={s.checkGrid}>
          {SUPPLEMENT_ITEMS.filter(item => !item.trainingOnly || isTraining).map(item => (
            <button
              key={item.key}
              className={`${s.checkBtn} ${supps[item.key] ? s.checkDone : ''}`}
              onClick={() => toggleSupp(item.key)}
            >
              <span>{supps[item.key] ? '✓ ' : ''}{item.label}</span>
              {item.detail && <span className={s.suppDetail}>{item.detail}</span>}
            </button>
          ))}
        </div>
      </div>

      <button className={s.saveBtn} onClick={save} disabled={status === 'saving'}>
        {status === 'saving' ? 'Saving…' : status === 'saved' ? '✓ Saved' : status === 'error' ? 'Error — retry' : 'Save Log'}
      </button>
    </div>
  )
}
