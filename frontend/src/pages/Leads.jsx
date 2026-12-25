import { useEffect, useState } from 'react'
import api, { currentUser, errorText } from '../api'
import Modal from '../components/Modal'
import LeadForm from '../components/LeadForm'

const empty = { search: '', status_id: '', page: 1 }

export default function Leads() {
  const isAdmin = currentUser().role === 'admin'
  const [query, setQuery] = useState(empty)
  const [search, setSearch] = useState('')
  const [result, setResult] = useState(null)
  const [statuses, setStatuses] = useState([])
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [version, setVersion] = useState(0)

  useEffect(() => {
    api.get('/statuses').then((r) => setStatuses(r.data)).catch((e) => setError(errorText(e)))
  }, [])

  useEffect(() => {
    let stale = false
    api.get('/leads', { params: query })
      .then((r) => { if (!stale) { setResult(r.data); setError('') } })
      .catch((e) => { if (!stale) setError(errorText(e)) })
    return () => { stale = true }
  }, [query, version])

  const done = (text) => {
    setEditing(null)
    setDeleting(null)
    setMessage(text)
    setVersion((v) => v + 1)
  }

  const remove = async () => {
    try {
      await api.delete(`/leads/${deleting.id}`)
      if (result.data.length === 1 && query.page > 1) setQuery({ ...query, page: query.page - 1 })
      done('Lead deleted')
    } catch (e) {
      setDeleting(null)
      setError(errorText(e))
    }
  }

  return (
    <>
      <div className="d-flex justify-content-between mb-3">
        <h1 className="h4">Leads</h1>
        <button className="btn btn-primary" onClick={() => setEditing({})}>Add lead</button>
      </div>
      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      <form className="row g-2 mb-3" onSubmit={(e) => { e.preventDefault(); setQuery({ ...query, search, page: 1 }) }}>
        <div className="col-md-5"><input className="form-control" placeholder="Name or phone" aria-label="Search" value={search} onChange={(e) => setSearch(e.target.value)} /></div>
        <div className="col-md-3">
          <select className="form-select" aria-label="Status" value={query.status_id} onChange={(e) => setQuery({ search, status_id: e.target.value, page: 1 })}>
            <option value="">All statuses</option>
            {statuses.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
        <div className="col-auto"><button className="btn btn-primary">Search</button></div>
        <div className="col-auto"><button type="button" className="btn btn-outline-secondary" onClick={() => { setSearch(''); setQuery(empty) }}>Clear</button></div>
      </form>

      {!result ? <p>Loading...</p> : result.data.length === 0 ? (
        <div className="panel">No leads found. Add a lead or clear the filters.</div>
      ) : (
        <div className="panel table-responsive">
          <table className="table align-middle mb-0">
            <thead><tr><th>Name</th><th>Phone</th><th>Status</th>{isAdmin && <th>Creator</th>}<th>Actions</th></tr></thead>
            <tbody>
              {result.data.map((l) => (
                <tr key={l.id}>
                  <td>{l.name}</td><td>{l.country_code} {l.phone}</td><td>{l.status}</td>{isAdmin && <td>{l.creator}</td>}
                  <td className="text-nowrap">
                    <button className="btn btn-sm btn-outline-secondary me-2" onClick={() => setEditing(l)}>Edit</button>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => setDeleting(l)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {result?.meta.total_pages > 1 && (
        <div className="d-flex gap-3 align-items-center mt-3">
          <button className="btn btn-outline-secondary" disabled={query.page <= 1} onClick={() => setQuery({ ...query, page: query.page - 1 })}>Previous</button>
          <span>Page {query.page} of {result.meta.total_pages} ({result.meta.total} leads)</span>
          <button className="btn btn-outline-secondary" disabled={query.page >= result.meta.total_pages} onClick={() => setQuery({ ...query, page: query.page + 1 })}>Next</button>
        </div>
      )}

      {editing && (
        <Modal title={editing.id ? 'Edit lead' : 'Add lead'} onClose={() => setEditing(null)}>
          <LeadForm lead={editing} statuses={statuses} onSaved={() => done('Lead saved')} />
        </Modal>
      )}
      {deleting && (
        <Modal title="Delete lead" onClose={() => setDeleting(null)}>
          <p>Delete {deleting.name}? This also removes the follow-up history.</p>
          <button className="btn btn-danger" onClick={remove}>Delete lead</button>
        </Modal>
      )}
    </>
  )
}
