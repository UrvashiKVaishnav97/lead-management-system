import { useState } from 'react'
import api, { errorText } from '../api'

export default function LeadForm({ lead, statuses, onSaved }) {
  const [form, setForm] = useState({
    name: lead.name || '', country_code: lead.country_code || '+91',
    phone: lead.phone || '', status_id: lead.status_id || '',
  })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    const found = {}
    if (!form.name.trim()) found.name = 'Enter a name'
    if (!/^\+[1-9]\d{0,3}$/.test(form.country_code)) found.country_code = 'Use a format like +91'
    if (!/^\d{6,15}$/.test(form.phone)) found.phone = 'Enter 6 to 15 digits'
    if (!form.status_id) found.status_id = 'Choose a status'
    setErrors(found)
    if (Object.keys(found).length) return

    setSaving(true)
    try {
      await (lead.id ? api.put(`/leads/${lead.id}`, form) : api.post('/leads', form))
      onSaved()
    } catch (err) {
      setErrors(err.response?.data?.errors || { form: errorText(err) })
      setSaving(false)
    }
  }

  const field = (key, label) => ({
    label,
    props: {
      id: key, value: form[key], className: `form-control ${errors[key] ? 'is-invalid' : ''}`,
      onChange: (e) => setForm({ ...form, [key]: e.target.value }),
    },
  })

  return (
    <form onSubmit={submit} noValidate>
      {errors.form && <div className="alert alert-danger">{errors.form}</div>}
      {[field('name', 'Name'), field('country_code', 'Country code'), field('phone', 'Phone')].map(({ label, props }) => (
        <div className="mb-3" key={props.id}>
          <label className="form-label" htmlFor={props.id}>{label}</label>
          <input {...props} />
          <div className="invalid-feedback">{errors[props.id]}</div>
        </div>
      ))}
      <div className="mb-3">
        <label className="form-label" htmlFor="status_id">Status</label>
        <select {...field('status_id').props}>
          <option value="">Choose...</option>
          {statuses.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <div className="invalid-feedback">{errors.status_id}</div>
      </div>
      <button className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save lead'}</button>
    </form>
  )
}
