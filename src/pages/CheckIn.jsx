import { useState } from 'react'
import { useCheckins } from '../hooks/useCheckins'
import { useLifts } from '../hooks/useLifts'
import { usePRs } from '../hooks/usePRs'
import { getCurrentPhase, SESSION_LIFTS, SESSION_TYPES, LIFT_NAMES } from '../lib/supabase'
import { format } from 'date-fns'
import s from './CheckIn.module.css'

const today = format(new Date(), 'yyyy-MM-dd')

function Field({ label, children, hint }) {
  return (
    <div className={s.field}>
      <label className={s.label}>{label}{hint && <span className={s.hint}> {hint}</span>}</label>
      {children}
    </div>
  )
}

export default function CheckIn() {
  const { upsertCheckin, rollingAvg, checkins } = useCheckins()
  const { insertLift, deleteLiftsByDate } = useLifts()
  const { checkAndUpdatePR } = usePRs()

  const [form, setForm] = useState({
    date: today,
    weight_kg: '',
    sleep_score: '',
    calories: '',
    protein_g: '',
    trained: false,
    session_type: '',
    cardio_mins: '45',
    cardio_speed: '4',
    cardio_incline: '15',
    energy_level: '',
    notes: '',
    lift_weight: '',
    lift_sets: '',
    lift_reps: '',
  })

  const [status, setStatus] = useState(null)
  const [prHits, setPrHits] = useState([])

  function set(key, val) { setForm(f => ({ ...f, [key]: val })) }

  const liftKey = SESSION_LIFTS[form.session_type]
  const liftName = liftKey ? LIFT_NAMES[liftKey] : null

  async function submit(e) {
    e.preventDefault()
    setStatus('saving')
    setPrHits([])

    const checkinRow = {
      date: form.date,
      weight_kg: form.weight_kg ? +form.weight_kg : null,
      sleep_score: form.sleep_score ? +form.sleep_score : null,
      calories: form.calories ? +form.calories : null,
      protein_g: form.protein_g ? +form.protein_g : null,
      trained: form.trained,
      session_type: form.trained ? form.session_type || null : null,
      cardio_mins: form.cardio_mins ? +form.cardio_mins : null,
      cardio_speed: form.cardio_speed ? +form.cardio_speed : null,
      cardio_incline: form.cardio_incline ? +form.cardio_incline : null,
      energy_level: form.energy_level ? +form.energy_level : null,
      notes: form.notes || null,
      phase: getCurrentPhase(),
    }

    const err = await upsertCheckin(checkinRow)
    if (err) { setStatus('error'); return }

    if (form.trained && liftKey && form.lift_weight && form.lift_sets && form.lift_reps) {
      await deleteLiftsByDate(form.date)
      const w = +form.lift_weight
      const sets = +form.lift_sets
      const reps = +form.lift_reps
      const volume = w * sets * reps
      await insertLift({ checkin_date: form.date, lift_name: liftKey, weight_kg: w, sets, reps })
      const hits = await checkAndUpdatePR(liftKey, w, volume, form.date)
      const newPRs = []
      if (hits.isWeightPR) newPRs.push(`${LIFT_NAMES[liftKey]} weight PR — ${w} kg`)
      if (hits.isVolumePR) newPRs.push(`${LIFT_NAMES[liftKey]} volume PR — ${volume}`)
      setPrHits(newPRs)
    }

    setStatus('saved')
  }

  const lastWeight = checkins[0]?.weight_kg

  return (
    <div className={s.page}>
      <h1 className={s.title}>Daily Check-In</h1>
      {rollingAvg.weight && (
        <div className={s.context}>
          <span>7-day avg weight: <strong>{rollingAvg.weight} kg</strong></span>
          {lastWeight && <span>Last: <strong>{lastWeight} kg</strong></span>}
          <span>7-day avg sleep: <strong>{rollingAvg.sleep ?? '—'}</strong></span>
          <span>7-day avg energy: <strong>{rollingAvg.energy ?? '—'}/10</strong></span>
        </div>
      )}

      <form className={s.form} onSubmit={submit}>
        <div className={s.grid2}>
          <Field label="Date">
            <input type="date" className={s.input} value={form.date} onChange={e => set('date', e.target.value)} />
          </Field>
          <Field label="Body Weight" hint="kg">
            <input type="number" step="0.1" className={s.input} placeholder="e.g. 82.5" value={form.weight_kg} onChange={e => set('weight_kg', e.target.value)} />
          </Field>
          <Field label="Sleep Score" hint="0–100">
            <input type="number" min="0" max="100" className={s.input} placeholder="e.g. 78" value={form.sleep_score} onChange={e => set('sleep_score', e.target.value)} />
          </Field>
          <Field label="Calories" hint="kcal">
            <input type="number" className={s.input} placeholder="e.g. 2200" value={form.calories} onChange={e => set('calories', e.target.value)} />
          </Field>
          <Field label="Protein" hint="g">
            <input type="number" className={s.input} placeholder="e.g. 185" value={form.protein_g} onChange={e => set('protein_g', e.target.value)} />
          </Field>
          <Field label="Energy Level" hint="1–10">
            <input type="number" min="1" max="10" className={s.input} placeholder="e.g. 7" value={form.energy_level} onChange={e => set('energy_level', e.target.value)} />
          </Field>
        </div>

        <div className={s.trainedRow}>
          <label className={s.toggle}>
            <input type="checkbox" checked={form.trained} onChange={e => set('trained', e.target.checked)} />
            <span>Trained today</span>
          </label>
        </div>

        {form.trained && (
          <div className={s.section}>
            <div className={s.sectionTitle}>Session</div>
            <div className={s.grid3}>
              {SESSION_TYPES.map(t => (
                <button
                  key={t} type="button"
                  className={`${s.typeBtn} ${form.session_type === t ? s.selected : ''}`}
                  onClick={() => set('session_type', t)}
                >
                  {t}
                </button>
              ))}
            </div>

            {liftKey && (
              <div className={s.liftBlock}>
                <div className={s.sectionTitle}>{liftName}</div>
                <div className={s.grid3}>
                  <Field label="Weight" hint="kg">
                    <input type="number" step="0.5" className={s.input} placeholder="e.g. 60" value={form.lift_weight} onChange={e => set('lift_weight', e.target.value)} />
                  </Field>
                  <Field label="Sets">
                    <input type="number" className={s.input} placeholder="e.g. 4" value={form.lift_sets} onChange={e => set('lift_sets', e.target.value)} />
                  </Field>
                  <Field label="Reps">
                    <input type="number" className={s.input} placeholder="e.g. 10" value={form.lift_reps} onChange={e => set('lift_reps', e.target.value)} />
                  </Field>
                </div>
                {form.lift_weight && form.lift_sets && form.lift_reps && (
                  <div className={s.volumeCalc}>
                    Volume: <strong>{(+form.lift_weight * +form.lift_sets * +form.lift_reps).toFixed(0)}</strong>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        <div className={s.section}>
          <div className={s.sectionTitle}>Cardio — Incline Treadmill (Zone 2, ~130 BPM)</div>
          <div className={s.grid3}>
            <Field label="Duration" hint="mins">
              <input type="number" className={s.input} placeholder="e.g. 30" value={form.cardio_mins} onChange={e => set('cardio_mins', e.target.value)} />
            </Field>
            <Field label="Speed" hint="km/h">
              <input type="number" step="0.5" className={s.input} placeholder="e.g. 5.5" value={form.cardio_speed} onChange={e => set('cardio_speed', e.target.value)} />
            </Field>
            <Field label="Incline" hint="%">
              <input type="number" step="0.5" className={s.input} placeholder="e.g. 12" value={form.cardio_incline} onChange={e => set('cardio_incline', e.target.value)} />
            </Field>
          </div>
        </div>

        <Field label="Notes">
          <textarea className={`${s.input} ${s.textarea}`} placeholder="Soreness, stress, anything notable…" value={form.notes} onChange={e => set('notes', e.target.value)} rows={3} />
        </Field>

        <button type="submit" className={s.submit} disabled={status === 'saving'}>
          {status === 'saving' ? 'Saving…' : 'Save Check-In'}
        </button>

        {status === 'saved' && (
          <div className={s.success}>
            Saved.
            {prHits.map(p => (
              <div key={p} className={s.pr}>🏆 NEW PR: {p}</div>
            ))}
          </div>
        )}
        {status === 'error' && <div className={s.error}>Save failed. Check your Supabase connection.</div>}
      </form>
    </div>
  )
}
