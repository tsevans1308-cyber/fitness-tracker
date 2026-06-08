import { useState, useEffect } from 'react'
import { format, subDays, parseISO } from 'date-fns'
import { useDailyLog } from '../hooks/useDailyLog'
import { MEALS, PHASE_MACROS, SUPPLEMENT_ITEMS, getCurrentPhase, calcSteakMacros } from '../lib/supabase'
import s from './MealTracker.module.css'

const today = format(new Date(), 'yyyy-MM-dd')
const yesterday = format(subDays(new Date(), 1), 'yyyy-MM-dd')

// ── Calorie ring ──────────────────────────────────────────────────────────────
function CalorieRing({ actual, target }) {
  const pct = target ? Math.min(100, (actual / target) * 100) : 0
  const circumference = 2 * Math.PI * 52
  const dash = (pct / 100) * circumference
  const color = pct >= 95 ? 'var(--green)' : pct >= 75 ? 'var(--accent)' : 'var(--yellow)'
  return (
    <div className={s.ringWrap}>
      <svg viewBox="0 0 120 120" className={s.ringSvg}>
        <circle cx="60" cy="60" r="52" fill="none" stroke="var(--border)" strokeWidth="8" />
        <circle
          cx="60" cy="60" r="52" fill="none"
          stroke={color} strokeWidth="8"
          strokeDasharray={`${dash} ${circumference}`}
          strokeLinecap="round"
          transform="rotate(-90 60 60)"
          style={{ transition: 'stroke-dasharray 0.4s ease' }}
        />
      </svg>
      <div className={s.ringInner}>
        <div className={s.ringKcal}>{actual}</div>
        <div className={s.ringLabel}>kcal</div>
        <div className={s.ringTarget}>/ {target}</div>
      </div>
    </div>
  )
}

// ── Macro bar ─────────────────────────────────────────────────────────────────
function MacroBar({ label, actual, target, color }) {
  const pct = target ? Math.min(100, Math.round((actual / target) * 100)) : 0
  const hit = target && Math.abs(actual - target) / target <= 0.10
  return (
    <div className={s.macroBarWrap}>
      <div className={s.macroBarLabel}>
        <span>{label}</span>
        <span style={{ color: hit ? 'var(--green)' : 'var(--text-muted)' }}>
          {Number(actual).toFixed(1)}g / {target}g
        </span>
      </div>
      <div className={s.macroBarBg}>
        <div className={s.macroBarFill} style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  )
}

// ── Previous day summary ──────────────────────────────────────────────────────
function PrevDaySummary() {
  const { log } = useDailyLog(yesterday)
  if (!log) return (
    <div className={s.prevDay}>
      <div className={s.prevDayTitle}>Yesterday</div>
      <div className={s.prevDayEmpty}>No data logged for {yesterday}</div>
    </div>
  )

  const tp = log.macro_target_p || 0
  const ap = log.macro_actual_p || 0
  const tc = log.macro_target_c || 0
  const ac = log.macro_actual_c || 0
  const tf = log.macro_target_f || 0
  const af = log.macro_actual_f || 0
  const kcal = ap * 4 + ac * 4 + af * 9
  const targetKcal = tp * 4 + tc * 4 + tf * 9

  const macroHit = tp && tc
    ? (Math.abs(ap - tp) / tp <= 0.10) && (Math.abs(ac - tc) / tc <= 0.10)
    : null

  const holisticItems = log.holistic_json ? Object.values(log.holistic_json).filter(Boolean).length : 0
  const holisticTotal = 10
  const holisticPct = Math.round((holisticItems / holisticTotal) * 100)

  return (
    <div className={s.prevDay}>
      <div className={s.prevDayTitle}>Yesterday — {format(parseISO(yesterday), 'EEE d MMM')}</div>
      <div className={s.prevDayGrid}>
        <div className={s.prevStat}>
          <span className={s.prevStatVal}>{kcal || '—'}</span>
          <span className={s.prevStatLabel}>kcal</span>
          {targetKcal > 0 && <span className={s.prevStatSub}>/ {targetKcal}</span>}
        </div>
        <div className={s.prevStat}>
          <span className={s.prevStatVal} style={{ color: ap >= tp * 0.9 ? 'var(--green)' : 'var(--red)' }}>
            {ap || '—'}g
          </span>
          <span className={s.prevStatLabel}>protein</span>
          {tp > 0 && <span className={s.prevStatSub}>/ {tp}g</span>}
        </div>
        <div className={s.prevStat}>
          <span className={s.prevStatVal}>{ac || '—'}g</span>
          <span className={s.prevStatLabel}>carbs</span>
          {tc > 0 && <span className={s.prevStatSub}>/ {tc}g</span>}
        </div>
        <div className={s.prevStat}>
          <span className={s.prevStatVal}>{af || '—'}g</span>
          <span className={s.prevStatLabel}>fat</span>
          {tf > 0 && <span className={s.prevStatSub}>/ {tf}g</span>}
        </div>
        <div className={s.prevStat}>
          <span className={s.prevStatVal} style={{
            color: macroHit === true ? 'var(--green)' : macroHit === false ? 'var(--red)' : 'var(--text-muted)'
          }}>
            {macroHit === null ? '—' : macroHit ? '✓ Hit' : '✗ Miss'}
          </span>
          <span className={s.prevStatLabel}>macros</span>
        </div>
        <div className={s.prevStat}>
          <span className={s.prevStatVal}>{log.trained ? '✓' : '✗'}</span>
          <span className={s.prevStatLabel}>trained</span>
          {log.trained && log.session_type && <span className={s.prevStatSub}>{log.session_type}</span>}
        </div>
        <div className={s.prevStat}>
          <span className={s.prevStatVal} style={{
            color: holisticPct >= 80 ? 'var(--green)' : holisticPct >= 55 ? 'var(--yellow)' : 'var(--red)'
          }}>
            {holisticPct}%
          </span>
          <span className={s.prevStatLabel}>holistic</span>
          <span className={s.prevStatSub}>{holisticItems}/{holisticTotal}</span>
        </div>
      </div>
    </div>
  )
}

// ── Main component ────────────────────────────────────────────────────────────
export default function MealTracker() {
  const [date, setDate] = useState(today)
  const { log, loading, upsert } = useDailyLog(date)

  const phase = getCurrentPhase()
  const [isTraining, setIsTraining] = useState(true)
  const [meals, setMeals] = useState({})
  const [supps, setSupps] = useState({})
  const [status, setStatus] = useState(null)

  useEffect(() => {
    if (log) {
      setIsTraining(log.trained ?? true)
      setMeals(log.meals_json || {})
      setSupps(log.supplements_json || {})
    } else {
      setMeals({})
      setSupps({})
    }
  }, [log])

  const targets = PHASE_MACROS[phase]?.[isTraining ? 'training' : 'rest'] || { p: 210, c: 245, f: 59 }
  const targetKcal = Math.round(targets.p * 4 + targets.c * 4 + targets.f * 9)

  const mealKeys = Object.keys(MEALS).filter(k => isTraining || !MEALS[k].trainingOnly)

  // Compute actuals — respects steak weight override
  const actuals = mealKeys.reduce((acc, k) => {
    const m = meals[k]
    const def = MEALS[k]
    if (!m?.eaten) return acc

    // Special case: steak with variable weight
    if (k === 'final_meal' && m.steakGrams) {
      const calc = calcSteakMacros(Number(m.steakGrams))
      acc.p += m.p ?? calc.p
      acc.c += m.c ?? calc.c
      acc.f += m.f ?? calc.f
    } else {
      acc.p += m.p ?? def.p
      acc.c += m.c ?? def.c
      acc.f += m.f ?? def.f
    }
    return acc
  }, { p: 0, c: 0, f: 0 })

  const totalKcal = Math.round(actuals.p * 4 + actuals.c * 4 + actuals.f * 9)

  function toggleMeal(key) {
    setMeals(prev => ({ ...prev, [key]: { ...(prev[key] || {}), eaten: !prev[key]?.eaten } }))
  }

  function setMealField(key, field, val) {
    setMeals(prev => ({
      ...prev,
      [key]: {
        ...(prev[key] || { eaten: true }),
        [field]: val === '' ? undefined : field === 'steakGrams' ? Number(val) : Number(val),
      },
    }))
  }

  // When steak weight changes, auto-update p/c/f
  function setSteakWeight(grams) {
    const val = grams === '' ? undefined : Number(grams)
    setMeals(prev => {
      const current = prev.final_meal || { eaten: true }
      if (!val) return { ...prev, final_meal: { ...current, steakGrams: undefined, p: undefined, c: undefined, f: undefined } }
      const calc = calcSteakMacros(val)
      return { ...prev, final_meal: { ...current, steakGrams: val, p: calc.p, c: calc.c, f: calc.f } }
    })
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
      macro_actual_p: Math.round(actuals.p),
      macro_actual_c: Math.round(actuals.c),
      macro_actual_f: Math.round(actuals.f),
      macro_target_p: Math.round(targets.p),
      macro_target_c: Math.round(targets.c),
      macro_target_f: Math.round(targets.f),
    })
    setStatus(err ? 'error' : 'saved')
    setTimeout(() => setStatus(null), 2500)
  }

  if (loading) return <div className={s.loading}>Loading…</div>

  return (
    <div className={s.page}>

      {/* Previous day summary */}
      <PrevDaySummary />

      {/* Header + date */}
      <div className={s.header}>
        <h1 className={s.title}>Meal Tracker</h1>
        <input type="date" className={s.datePicker} value={date} onChange={e => setDate(e.target.value)} />
      </div>

      {/* Training toggle */}
      <div className={s.toggleRow}>
        <button className={`${s.toggleBtn} ${isTraining ? s.active : ''}`} onClick={() => setIsTraining(true)}>
          Training Day
        </button>
        <button className={`${s.toggleBtn} ${!isTraining ? s.active : ''}`} onClick={() => setIsTraining(false)}>
          Rest Day
        </button>
      </div>

      {/* Calorie ring + macro bars */}
      <div className={s.macroSummary}>
        <CalorieRing actual={totalKcal} target={targetKcal} />
        <div className={s.macroBars}>
          <MacroBar label="Protein" actual={actuals.p} target={targets.p} color="var(--accent)" />
          <MacroBar label="Carbs"   actual={actuals.c} target={targets.c} color="var(--yellow)" />
          <MacroBar label="Fat"     actual={actuals.f} target={targets.f} color="var(--green)" />
        </div>
      </div>

      {/* Meal list */}
      <div className={s.mealList}>
        {mealKeys.map(key => {
          const def = MEALS[key]
          const m = meals[key] || {}
          const eaten = !!m.eaten
          const isSteak = key === 'final_meal'

          // Displayed macros for this meal
          const displayP = isSteak && m.steakGrams ? calcSteakMacros(m.steakGrams).p : (m.p ?? def.p)
          const displayC = isSteak && m.steakGrams ? calcSteakMacros(m.steakGrams).c : (m.c ?? def.c)
          const displayF = isSteak && m.steakGrams ? calcSteakMacros(m.steakGrams).f : (m.f ?? def.f)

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
                  {displayP}P · {displayC}C · {displayF}F
                </span>
              </div>

              {eaten && (
                <div className={s.mealExpanded}>
                  {/* Steak weight slider */}
                  {isSteak && (
                    <div className={s.steakRow}>
                      <label className={s.steakLabel}>
                        Steak weight <span className={s.steakNote}>(trimmed, fat cap off)</span>
                      </label>
                      <div className={s.steakInputRow}>
                        <input
                          type="range" min="180" max="300" step="5"
                          value={m.steakGrams ?? 200}
                          onChange={e => setSteakWeight(e.target.value)}
                          className={s.steakSlider}
                        />
                        <div className={s.steakGrams}>
                          <input
                            type="number" min="150" max="350" step="5"
                            value={m.steakGrams ?? 200}
                            onChange={e => setSteakWeight(e.target.value)}
                            className={s.steakNumInput}
                          />
                          <span>g</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Manual macro overrides */}
                  <div className={s.mealMacros}>
                    {['p', 'c', 'f'].map(macro => (
                      <label key={macro} className={s.macroInput}>
                        <span>{macro.toUpperCase()}g</span>
                        <input
                          type="number" min="0" step="0.1"
                          placeholder={isSteak && m.steakGrams
                            ? calcSteakMacros(m.steakGrams)[macro]
                            : def[macro]}
                          value={isSteak ? (calcSteakMacros(m.steakGrams ?? def.variableWeight.defaultGrams)[macro]) : (m[macro] ?? '')}
                          onChange={e => setMealField(key, macro, e.target.value)}
                          readOnly={isSteak}
                          className={isSteak ? s.macroReadOnly : ''}
                        />
                      </label>
                    ))}
                  </div>
                  {isSteak && (
                    <div className={s.steakCalc}>
                      {(m.steakGrams ?? 200)}g steak → {displayP}P · {displayC}C · {displayF}F
                      · {Math.round(displayP * 4 + displayF * 9)} kcal (excl. carbs from sides)
                    </div>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Supplements */}
      <div className={s.section}>
        <h2 className={s.sectionTitle}>Supplements</h2>
        <div className={s.checkList}>
          {SUPPLEMENT_ITEMS.filter(item => !item.trainingOnly || isTraining).map(item => (
            <button
              key={item.key}
              className={`${s.checkBtn} ${supps[item.key] ? s.checkDone : ''}`}
              onClick={() => toggleSupp(item.key)}
            >
              <span className={s.checkBtnTop}>{supps[item.key] ? '✓ ' : ''}{item.label}</span>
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
