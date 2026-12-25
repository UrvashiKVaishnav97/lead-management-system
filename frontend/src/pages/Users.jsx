import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import api, { currentUser, errorText } from '../api'
import Modal from '../components/Modal'

export default function Users() {
  const [users, setUsers] = useState(null)
  const [form, setForm] = useState(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const load = () => api.get('/users').then((r) => setUsers(r.data)).catch((e) => setError(errorText(e)))
  useEffect(() => { load() }, [])

  if (currentUser().role !== 'admin') return <Navigate to="/" replace />

  const open = (u) => { setError(''); setMessage(''); setForm({ ...u, password: '' }) }
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const save = async (e) => {
    e.preventDefault()
    if (!form.name.trim() || !/^\S+@\S+\.\S+$/.test(form.email)) return setError('Enter a name and a valid email')
    if ((!form.id || form.password) && form.password.length < 8) return setError('Password needs at least 8 characters')
    try {
      await (form.id ? api.put(`/users/${form.id}`, form) : api.post('/users', form))
      setForm(null)
      setError('')
      setMessage('User saved')
      load()
    } catch (err) {
      setError(Object.values(err.response?.data?.errors || {}).join(' ') || errorText(err))
    }
  }

  const input = (name, label, type = 'text') => (
    <div className="mb-3">
      <label className="form-label" htmlFor={name}>{label}</label>
      <input id={name} name={name} type={type} className="form-control" value={form[name]} onChange={change} autoComplete="new-password" />
    </div>
  )

  return (
    <>
      <div className="d-flex justify-content-between mb-3">
        <h1 className="h4">Users</h1>
        <button className="btn btn-primary" onClick={() => open({ name: '', email: '', role: 'user', is_active: '1' })}>Add user</button>
      </div>
      {message && <div className="alert alert-success">{message}</div>}
      {error && !form && <div className="alert alert-danger">{error}</div>}
      {!users ? <p>Loading...</p> : (
        <div className="panel table-responsive">
          <table className="table align-middle mb-0">
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Account</th><th>Actions</th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.name}</td><td>{u.email}</td><td>{u.role}</td>
                  <td>{Number(u.is_active) ? 'Active' : 'Inactive'}</td>
                  <td><button className="btn btn-sm btn-outline-secondary" onClick={() => open(u)}>Edit</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {form && (
        <Modal title={form.id ? 'Edit user' : 'Add user'} onClose={() => { setForm(null); setError('') }}>
          <form onSubmit={save} noValidate>
            {error && <div className="alert alert-danger">{error}</div>}
            {input('name', 'Name')}
            {input('email', 'Email', 'email')}
            {input('password', form.id ? 'New password (leave blank to keep)' : 'Password', 'password')}
            <label className="form-label" htmlFor="role">Role</label>
            <select id="role" name="role" className="form-select mb-3" value={form.role} onChange={change}>
              <option value="user">User</option><option value="admin">Admin</option>
            </select>
            <label className="form-label" htmlFor="is_active">Account</label>
            <select id="is_active" name="is_active" className="form-select mb-3" value={String(form.is_active)} onChange={change}>
              <option value="1">Active</option><option value="0">Inactive</option>
            </select>
            <button className="btn btn-primary">Save user</button>
          </form>
        </Modal>
      )}
    </>
  )
}
