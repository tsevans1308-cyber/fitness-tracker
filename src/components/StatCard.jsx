import s from './StatCard.module.css'

export default function StatCard({ label, value, unit, sub, color }) {
  const colorClass = color === 'green' ? s.green : color === 'red' ? s.red : color === 'yellow' ? s.yellow : ''
  return (
    <div className={`${s.card} ${colorClass}`}>
      <div className={s.label}>{label}</div>
      <div className={s.value}>
        {value != null ? value : <span className={s.empty}>—</span>}
        {unit && value != null && <span className={s.unit}> {unit}</span>}
      </div>
      {sub && <div className={s.sub}>{sub}</div>}
    </div>
  )
}
