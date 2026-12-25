import { useState } from 'react'

export default function LeadFilters({ statuses, statusId, onApply, onClear }) {
  const [search, setSearch] = useState('')

  const submit = (e) => {
    e.preventDefault()
    onApply(search, statusId)
  }

  return (
    <form className="row g-2 mb-3" onSubmit={submit}>
      <div className="col-md-5"><input className="form-control" placeholder="Name or phone" aria-label="Search" value={search} onChange={(e) => setSearch(e.target.value)} /></div>
      <div className="col-md-3">
        <select className="form-select" aria-label="Status" value={statusId} onChange={(e) => onApply(search, e.target.value)}>
          <option value="">All statuses</option>
          {statuses.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>
      <div className="col-auto"><button className="btn btn-primary">Search</button></div>
      <div className="col-auto"><button type="button" className="btn btn-outline-secondary" onClick={() => { setSearch(''); onClear() }}>Clear</button></div>
    </form>
  )
}
