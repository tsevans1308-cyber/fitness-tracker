import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './hooks/useAuth'
import NavBar from './components/NavBar'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import CheckIn from './pages/CheckIn'
import MealTracker from './pages/MealTracker'
import LiftHistory from './pages/LiftHistory'
import HolisticPage from './pages/HolisticPage'
import MetricsDashboard from './pages/MetricsDashboard'
import PhaseTracker from './pages/PhaseTracker'
import WeeklySummary from './pages/WeeklySummary'
import { isConfigured } from './lib/supabase'
import './styles/globals.css'

function SetupBanner() {
  return (
    <div style={{
      background: '#2a1f0a', border: '1px solid #f0b840', borderRadius: 8,
      padding: '0.65rem 1rem', margin: '1rem', fontSize: 13,
      color: '#f0b840', display: 'flex', gap: '0.5rem', alignItems: 'center'
    }}>
      <strong>Setup required:</strong> Add your Supabase URL and anon key to{' '}
      <code style={{ background: '#1a1400', padding: '1px 6px', borderRadius: 4 }}>.env</code>
      , then run the SQL schema. See the README for details.
    </div>
  )
}

function AppShell() {
  const { session, loading } = useAuth()

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', color: 'var(--text-muted)' }}>
      Loading…
    </div>
  )

  // If Supabase is configured and user is not authenticated, show login
  if (isConfigured && !session) return <Login />

  return (
    <>
      <NavBar />
      {!isConfigured && <SetupBanner />}
      <Routes>
        <Route path="/"         element={<Dashboard />} />
        <Route path="/checkin"  element={<CheckIn />} />
        <Route path="/meals"    element={<MealTracker />} />
        <Route path="/lifts"    element={<LiftHistory />} />
        <Route path="/holistic" element={<HolisticPage />} />
        <Route path="/metrics"  element={<MetricsDashboard />} />
        <Route path="/phases"   element={<PhaseTracker />} />
        <Route path="/weekly"   element={<WeeklySummary />} />
        <Route path="*"         element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  )
}
