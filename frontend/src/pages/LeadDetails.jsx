import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api, { errorText } from '../api'

const blank = { status_id: '', message: '', next_date: '' }

export default function LeadDetails() {
  const { id } = useParams()
  const [lead, setLead] = useState(null)
  const [statuses, setStatuses] = useState([])
  const [form, setForm] = useState(blank)
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)

  const load = () => api.get(`/leads/${id}`).then((r) => {
    setLead(r.data)
    setForm({ ...blank, status_id: r.data.status_id })
  }).catch((e) => setErrors({ page: errorText(e) }))

  useEffect(() => {
    load()
    api.get('/statuses').then((r) => setStatuses(r.data)).catch((e) => setErrors({ page: errorText(e) }))
  }, [id])

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setMessage('')
    if (!form.status_id || !form.message.trim()) return setErrors({ form: 'Choose a status and enter a message' })
    setSaving(true)
    try {
      await api.post(`/leads/${id}/updates`, form)
      setErrors({})
      setMessage('Update saved')
      await load()
    } catch (err) {
      setErrors({ form: Object.values(err.response?.data?.errors || {}).join(' ') || errorText(err) })
    }
    setSaving(false)
  }

  if (errors.page) return <div className="alert alert-danger">{errors.page} <Link to="/leads">Back to leads</Link></div>
  if (!lead) return <p>Loading...</p>

  return (
    <div className="row g-3">
      <div className="col-md-5">
        <div className="panel mb-3">
          <h1 className="h4">{lead.name}</h1>
          <p className="mb-1">Phone: {lead.country_code} {lead.phone}</p>
          <p className="mb-1">Status: {lead.status}</p>
          <p className="mb-1">Created by: {lead.creator}</p>
          <p className="mb-1">Created: {lead.created_at}</p>
          <p className="mb-0">Updated: {lead.updated_at}</p>
        </div>
        <form className="panel" onSubmit={submit} noValidate>
          <h2 className="h6">Add an update</h2>
          {message && <div className="alert alert-success">{message}</div>}
          {errors.form && <div className="alert alert-danger">{errors.form}</div>}
          <label className="form-label" htmlFor="status_id">Status</label>
          <select id="status_id" name="status_id" className="form-select mb-2" value={form.status_id} onChange={change}>
            <option value="">Choose...</option>
            {statuses.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <label className="form-label" htmlFor="message">Message</label>
          <textarea id="message" name="message" className="form-control mb-2" rows="3" value={form.message} onChange={change} />
          <label className="form-label" htmlFor="next_date">Next interaction date (optional)</label>
          <input id="next_date" name="next_date" type="date" className="form-control mb-3" value={form.next_date} onChange={change} />
          <button className="btn btn-primary" disabled={saving}>Save update</button>
        </form>
      </div>
      <div className="col-md-7">
        <div className="panel">
          <h2 className="h6">History</h2>
          {lead.history.length === 0 && <p className="mb-0">No updates yet.</p>}
          {lead.history.map((h) => (
            <div className="border-top py-2" key={h.id}>
              <strong>{h.status}</strong>
              <p className="mb-1">{h.message}</p>
              <small className="text-muted">By {h.user} on {h.created_at}{h.next_date && `. Next: ${h.next_date}`}</small>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
