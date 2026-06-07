import { useState } from 'react'
import { useAuth } from '../hooks/useAuth'

export default function Login() {
  const { signIn, signUp } = useAuth()
  const [mode, setMode] = useState('login') // 'login' | 'signup'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [status, setStatus] = useState(null)
  const [error, setError] = useState('')

  async function submit(e) {
    e.preventDefault()
    setError('')
    setStatus('loading')
    const err = mode === 'login'
      ? await signIn(email, password)
      : await signUp(email, password)
    if (err) { setError(err.message); setStatus(null) }
    else if (mode === 'signup') setStatus('check_email')
    // login: onAuthStateChange will redirect
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg)', padding: '1rem',
    }}>
      <div style={{
        background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12,
        padding: '2rem', width: '100%', maxWidth: 380,
      }}>
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div style={{ fontSize: 32, marginBottom: 4 }}>💪</div>
          <h1 style={{ fontSize: 20, fontWeight: 700, color: 'var(--text)' }}>Thomas's Fitness Tracker</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4 }}>
            {mode === 'login' ? 'Sign in to continue' : 'Create your account'}
          </p>
        </div>

        {status === 'check_email' ? (
          <div style={{ color: 'var(--green)', textAlign: 'center', padding: '1rem' }}>
            Check your email to confirm your account.
          </div>
        ) : (
          <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <input
              type="email" required placeholder="Email"
              value={email} onChange={e => setEmail(e.target.value)}
              style={inputStyle}
            />
            <input
              type="password" required placeholder="Password" minLength={6}
              value={password} onChange={e => setPassword(e.target.value)}
              style={inputStyle}
            />
            {error && <div style={{ color: 'var(--red)', fontSize: 13 }}>{error}</div>}
            <button type="submit" disabled={status === 'loading'} style={btnStyle}>
              {status === 'loading' ? 'Loading…' : mode === 'login' ? 'Sign In' : 'Sign Up'}
            </button>
          </form>
        )}

        <div style={{ textAlign: 'center', marginTop: '1rem', fontSize: 13, color: 'var(--text-muted)' }}>
          {mode === 'login' ? (
            <>No account? <button onClick={() => setMode('signup')} style={linkStyle}>Sign up</button></>
          ) : (
            <>Have an account? <button onClick={() => setMode('login')} style={linkStyle}>Sign in</button></>
          )}
        </div>
      </div>
    </div>
  )
}

const inputStyle = {
  background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 8,
  padding: '0.65rem 0.85rem', color: 'var(--text)', outline: 'none', width: '100%',
  fontSize: 14,
}

const btnStyle = {
  background: 'var(--accent)', border: 'none', borderRadius: 8,
  padding: '0.7rem', color: '#fff', fontWeight: 600, cursor: 'pointer', fontSize: 14,
}

const linkStyle = {
  background: 'none', border: 'none', color: 'var(--accent)',
  cursor: 'pointer', textDecoration: 'underline', fontSize: 13,
}
