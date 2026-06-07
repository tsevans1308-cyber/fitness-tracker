import { NavLink } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import s from './NavBar.module.css'

const links = [
  { to: '/',        label: 'Home',     icon: '⊞' },
  { to: '/checkin', label: 'Check-In', icon: '✎' },
  { to: '/meals',   label: 'Meals',    icon: '🍽' },
  { to: '/lifts',   label: 'Lifts',    icon: '🏋' },
  { to: '/holistic',label: 'Holistic', icon: '☀' },
  { to: '/metrics', label: 'Metrics',  icon: '📊' },
  { to: '/phases',  label: 'Phases',   icon: '🗓' },
  { to: '/weekly',  label: 'Weekly',   icon: '📋' },
]

export default function NavBar() {
  const { session, signOut } = useAuth()

  return (
    <nav className={s.nav}>
      <div className={s.top}>
        <span className={s.logo}>LIFT</span>
        {session && (
          <button onClick={signOut} className={s.signOut}>Sign Out</button>
        )}
      </div>
      <div className={s.links}>
        {links.map(l => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.to === '/'}
            className={({ isActive }) => `${s.link} ${isActive ? s.active : ''}`}
          >
            <span className={s.icon}>{l.icon}</span>
            <span className={s.label}>{l.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
