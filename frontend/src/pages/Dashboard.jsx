import { useEffect, useState } from 'react'
import api, { errorText } from '../api'

function List({ title, rows, extra }) {
  return (
    <div className="col-md-6">
      <div className="panel h-100">
        <h2 className="h6">{title}</h2>
        {rows.length === 0 && <p className="text-muted mb-0">Nothing here yet.</p>}
        {rows.map((r) => (
          <div className="d-flex justify-content-between border-top py-2" key={r.id}>
            <span>{r.name}</span><span className="text-muted">{r[extra]}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/dashboard').then((r) => setData(r.data)).catch((e) => setError(errorText(e)))
  }, [])

  if (error) return <div className="alert alert-danger">{error}</div>
  if (!data) return <p>Loading...</p>

  return (
    <div className="row g-3">
      {[['Total leads', data.total], ...Object.entries(data.by_status)].map(([label, count]) => (
        <div className="col-6 col-md-3" key={label}>
          <div className="panel"><div className="h3 mb-0">{count}</div>{label}</div>
        </div>
      ))}
      <List title="Upcoming follow-ups" rows={data.upcoming} extra="next_date" />
      <List title="Recently added or updated" rows={data.recent} extra="updated_at" />
    </div>
  )
}
