import { useState } from 'react'
import api, { errorText } from '../api'
import './Login.css'

const stages = ['New', 'Contacted', 'Interested', 'Follow-up', 'Converted']

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(email) || !password) return setError('Enter a valid email and password')
    setError('')
    setBusy(true)
    try {
      const { data } = await api.post('/login', { email, password })
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))
      window.location.href = '/'
    } catch (err) {
      setError(errorText(err))
      setBusy(false)
    }
  }

  return (
    <div className="login">
      <section className="login-story">
        <strong className="login-brand">Lead desk</strong>
        <div>
          <h1>Every lead, from first call to customer.</h1>
          <ol className="login-path">
            {stages.map((s) => <li key={s}>{s}</li>)}
          </ol>
        </div>
      </section>

      <section className="login-side">
        <form onSubmit={submit} noValidate>
          <h2>Log in</h2>
          <p className="login-hint">Use the account your admin gave you.</p>
          {error && <div className="alert alert-danger" role="alert">{error}</div>}

          <label className="form-label" htmlFor="email">Email</label>
          <input id="email" type="email" autoComplete="username" className="form-control form-control-lg mb-3"
            value={email} onChange={(e) => setEmail(e.target.value)} />

          <label className="form-label" htmlFor="password">Password</label>
          <div className="input-group input-group-lg mb-4">
            <input id="password" type={show ? 'text' : 'password'} autoComplete="current-password" className="form-control"
              value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="button" className="btn btn-outline-secondary" onClick={() => setShow(!show)}>
              {show ? 'Hide' : 'Show'}
            </button>
          </div>

          <button className="btn btn-primary btn-lg w-100" disabled={busy}>{busy ? 'Logging in...' : 'Log in'}</button>
        </form>
      </section>
    </div>
  )
}