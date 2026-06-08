import { useState, useEffect } from 'react'
import { format } from 'date-fns'
import { useDailyLog } from '../hooks/useDailyLog'
import { HOLISTIC_ITEMS, EVENING_PREP_ITEMS } from '../lib/supabase'
import s from './HolisticPage.module.css'

const today = format(new Date(), 'yyyy-MM-dd')

function CheckItem({ done, label, note, onToggle }) {
  return (
    <button className={`${s.item} ${done ? s.done : ''}`} onClick={onToggle}>
      <span className={s.checkBox}>{done ? '✓' : ''}</span>
      <span className={s.itemText}>
        <span className={s.itemLabel}>{label}</span>
        {note && <span className={s.itemNote}>{note}</span>}
      </span>
    </button>
  )
}

export default function HolisticPage() {
  const [date, setDate] = useState(today)
  const { log, loading, upsert } = useDailyLog(date)

  const [checks, setChecks]   = useState({})   // holistic items
  const [evening, setEvening] = useState({})   // evening prep items (stored under holistic_json with prep_ keys)
  const [notes, setNotes]     = useState('')
  const [status, setStatus]   = useState(null)

  useEffect(() => {
    const h = log?.holistic_json || {}
    // Split into holistic vs evening prep by key prefix
    const holisticChecks = {}
    const eveningChecks  = {}
    for (const [k, v] of Object.entries(h)) {
      if (k.startsWith('prep_')) eveningChecks[k] = v
      else holisticChecks[k] = v
    }
    setChecks(holisticChecks)
    setEvening(eveningChecks)
    setNotes(log?.notes || '')
  }, [log])

  function toggle(key) { setChecks(prev => ({ ...prev, [key]: !prev[key] })) }
  function toggleEvening(key) { setEvening(prev => ({ ...prev, [key]: !prev[key] })) }

  const completedCount = HOLISTIC_ITEMS.filter(i => checks[i.key]).length
  const pct = Math.round((completedCount / HOLISTIC_ITEMS.length) * 100)
  const eveningCount = EVENING_PREP_ITEMS.filter(i => evening[i.key]).length

  async function save() {
    setStatus('saving')
    // Merge holistic + evening prep into holistic_json
    const merged = { ...checks, ...evening }
    const err = await upsert({ holistic_json: merged, notes })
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

      {/* Progress ring */}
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
        <div className={s.scoreSub}>{completedCount} / {HOLISTIC_ITEMS.length} habits today</div>
      </div>

      {/* Daily holistic checklist */}
      <div className={s.list}>
        {HOLISTIC_ITEMS.map(item => (
          <CheckItem
            key={item.key}
            done={!!checks[item.key]}
            label={item.label}
            note={item.note}
            onToggle={() => toggle(item.key)}
          />
        ))}
      </div>

      {/* Night-before prep checklist */}
      <div className={s.sectionHeader}>
        <span className={s.sectionTitle}>🌙 Night-Before Prep</span>
        <span className={s.sectionCount}>{eveningCount}/{EVENING_PREP_ITEMS.length} done</span>
      </div>
      <div className={s.list}>
        {EVENING_PREP_ITEMS.map(item => (
          <CheckItem
            key={item.key}
            done={!!evening[item.key]}
            label={item.label}
            note={item.note}
            onToggle={() => toggleEvening(item.key)}
          />
        ))}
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
