import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { currentUser, errorText } from '../api'
import './Dashboard.css'

const stages = ['New', 'Contacted', 'Interested', 'Follow-up', 'Converted', 'Not Interested']

const niceDate = (value) =>
  new Date(value.replace(' ', 'T')).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })

function LeadList({ title, rows, dateKey, empty }) {
  return (
    <div className="col-lg-6">
      <div className="panel h-100">
        <h2 className="h5">{title}</h2>
        {rows.length === 0 && <p className="text-muted mb-0">{empty}</p>}
        {rows.map((r) => (
          <Link className="dash-row" to={`/leads/${r.id}`} key={r.id}>
            <span><strong>{r.name}</strong><small>{r.status}</small></span>
            <span>{niceDate(r[dateKey])}</span>
          </Link>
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
    <>
      <h1 className="h3 mb-3">Hello, {currentUser().name}</h1>

      <div className="panel dash-summary mb-3">
        <div>
          <div className="dash-total">{data.total}</div>
          <div>Total leads</div>
        </div>
        <div>
          {stages.map((stage) => {
            const count = data.by_status[stage] || 0
            const width = data.total ? (count / data.total) * 100 : 0
            return (
              <div className="dash-stage" key={stage}>
                <span>{stage}</span>
                <div className="dash-track"><div style={{ width: `${width}%` }} /></div>
                <strong>{count}</strong>
              </div>
            )
          })}
        </div>
      </div>

      <div className="row g-3">
        <LeadList title="Upcoming follow-ups" rows={data.upcoming} dateKey="next_date" empty="No follow-ups planned. Open a lead to add one." />
        <LeadList title="Recently added or updated" rows={data.recent} dateKey="updated_at" empty="No leads yet. Add one from the Leads page." />
      </div>
    </>
  )
}