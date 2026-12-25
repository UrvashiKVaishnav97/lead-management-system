import { useEffect, useState } from 'react'
import api, { currentUser, errorText } from '../api'
import Modal from '../components/Modal'
import LeadForm from '../components/LeadForm'
import ImportExport from '../components/ImportExport'
import LeadFilters from '../components/LeadFilters'
import LeadTable from '../components/LeadTable'
import ConfirmDialog from '../components/ConfirmDialog'

const empty = { search: '', status_id: '', page: 1 }

export default function Leads() {
  const isAdmin = currentUser().role === 'admin'
  const [query, setQuery] = useState(empty)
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

      {isAdmin && <ImportExport query={query} onImported={() => setVersion((v) => v + 1)} />}

      <LeadFilters
        statuses={statuses}
        statusId={query.status_id}
        onApply={(search, status_id) => setQuery({ search, status_id, page: 1 })}
        onClear={() => setQuery(empty)}
      />

      {!result ? <p>Loading...</p> : result.data.length === 0 ? (
        <div className="panel">No leads found. Add a lead or clear the filters.</div>
      ) : (
        <LeadTable leads={result.data} showCreator={isAdmin} onEdit={setEditing} onDelete={setDeleting} />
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
        <ConfirmDialog
          title="Delete lead"
          message={`Delete ${deleting.name}? This also removes the follow-up history.`}
          confirmText="Delete lead"
          onConfirm={remove}
          onCancel={() => setDeleting(null)}
        />
      )}
    </>
  )
}
