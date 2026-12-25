import { useState } from 'react'
import api, { errorText } from '../api'

export default function ImportExport({ query, onImported }) {
  const [summary, setSummary] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const importFile = async (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    const body = new FormData()
    body.append('file', file)
    setBusy(true)
    setError('')
    setSummary(null)
    try {
      const { data } = await api.post('/leads/import', body)
      setSummary(data)
      onImported()
    } catch (err) {
      setError(errorText(err))
    }
    setBusy(false)
  }

  const exportFile = async () => {
    try {
      const { data } = await api.get('/leads/export', { params: query, responseType: 'blob' })
      const link = document.createElement('a')
      link.href = URL.createObjectURL(data)
      link.download = 'leads.csv'
      link.click()
      URL.revokeObjectURL(link.href)
    } catch (err) {
      setError(errorText(err))
    }
  }

  return (
    <div className="panel mb-3">
      <label className="form-label" htmlFor="csv">Import CSV (columns: name, country_code, phone, status)</label>
      <div className="d-flex flex-wrap gap-2">
        <input id="csv" type="file" accept=".csv" className="form-control w-auto" onChange={importFile} disabled={busy} />
        <button className="btn btn-outline-secondary" onClick={exportFile}>Export CSV</button>
      </div>
      {busy && <p className="mt-2 mb-0">Importing...</p>}
      {error && <div className="alert alert-danger mt-2 mb-0">{error}</div>}
      {summary && (
        <div className="alert alert-info mt-2 mb-0">
          {summary.success} imported, {summary.failed} failed.
          {summary.errors.map((r) => <div key={r.row}>Row {r.row}: {r.errors.join(', ')}</div>)}
        </div>
      )}
    </div>
  )
}
