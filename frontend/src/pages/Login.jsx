import { useState } from 'react'
import api, { errorText } from '../api'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(email) || !password) return setError('Enter a valid email and password')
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
    <form className="panel mx-auto mt-5" style={{ maxWidth: 360 }} onSubmit={submit} noValidate>
      <h1 className="h4 mb-3">Log in to Lead desk</h1>
      {error && <div className="alert alert-danger">{error}</div>}
      <label className="form-label" htmlFor="email">Email</label>
      <input id="email" type="email" className="form-control mb-3" value={email} onChange={(e) => setEmail(e.target.value)} />
      <label className="form-label" htmlFor="password">Password</label>
      <input id="password" type="password" className="form-control mb-3" value={password} onChange={(e) => setPassword(e.target.value)} />
      <button className="btn btn-primary w-100" disabled={busy}>{busy ? 'Logging in...' : 'Log in'}</button>
    </form>
  )
}
