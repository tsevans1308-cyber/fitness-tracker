import { useState, useEffect } from 'react'
import { format } from 'date-fns'
import { useDailyLog } from '../hooks/useDailyLog'
import { HOLISTIC_ITEMS } from '../lib/supabase'
import s from './HolisticPage.module.css'

const today = format(new Date(), 'yyyy-MM-dd')

export default function HolisticPage() {
  const [date, setDate] = useState(today)
  const { log, loading, upsert } = useDailyLog(date)

  const [checks, setChecks] = useState({})
  const [notes, setNotes] = useState('')
  const [status, setStatus] = useState(null)

  useEffect(() => {
    if (log) {
      setChecks(log.holistic_json || {})
      setNotes(log.notes || '')
    } else {
      setChecks({})
      setNotes('')
    }
  }, [log])

  function toggle(key) {
    setChecks(prev => ({ ...prev, [key]: !prev[key] }))
  }

  const completedCount = HOLISTIC_ITEMS.filter(i => checks[i.key]).length
  const pct = Math.round((completedCount / HOLISTIC_ITEMS.length) * 100)

  async function save() {
    setStatus('saving')
    const err = await upsert({ holistic_json: checks, notes })
    setStatus(err ? 'error' : 'saved')
    setTimeout(() => setStatus(null), 2000)
  }

  if (loading) return <div className={s.loading}>Loading…</div>

  return (
    <div className={s.page}>
      <div className={s.header}>
        <h1 className={s.title}>Holistic Habits</h1>
        <input type="date" className={s.datePicker} value={date} onChange={e => setDate(e.target.value)} />
      </div>

      {/* Progress ring / score */}
      <div className={s.scoreBox}>
        <div className={s.scoreCircle}>
          <svg viewBox="0 0 64 64" className={s.ring}>
            <circle cx="32" cy="32" r="28" fill="none" stroke="var(--border)" strokeWidth="5" />
            <circle
              cx="32" cy="32" r="28" fill="none"
              stroke={pct >= 80 ? 'var(--green)' : pct >= 55 ? 'var(--yellow)' : 'var(--red)'}
              strokeWidth="5"
              strokeDasharray={`${(pct / 100) * 175.9} 175.9`}
              strokeLinecap="round"
              transform="rotate(-90 32 32)"
            />
          </svg>
          <div className={s.scoreText}>{pct}%</div>
        </div>
        <div className={s.scoreSub}>{completedCount} / {HOLISTIC_ITEMS.length} habits</div>
      </div>

      {/* Checklist */}
      <div className={s.list}>
        {HOLISTIC_ITEMS.map(item => {
          const done = !!checks[item.key]
          return (
            <button
              key={item.key}
              className={`${s.item} ${done ? s.done : ''}`}
              onClick={() => toggle(item.key)}
            >
              <span className={s.checkBox}>{done ? '✓' : ''}</span>
              <span className={s.itemText}>
                <span className={s.itemLabel}>{item.label}</span>
                {item.note && <span className={s.itemNote}>{item.note}</span>}
              </span>
            </button>
          )
        })}
      </div>

      <div className={s.notesWrap}>
        <label className={s.notesLabel}>Notes</label>
        <textarea
          className={s.notes}
          rows={3}
          placeholder="Soreness, mood, anything notable…"
          value={notes}
          onChange={e => setNotes(e.target.value)}
        />
      </div>

      <button className={s.saveBtn} onClick={save} disabled={status === 'saving'}>
        {status === 'saving' ? 'Saving…' : status === 'saved' ? '✓ Saved' : status === 'error' ? 'Error — retry' : 'Save'}
      </button>
    </div>
  )
}
