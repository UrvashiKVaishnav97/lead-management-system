import { Link } from 'react-router-dom'

export default function LeadTable({ leads, showCreator, onEdit, onDelete }) {
  return (
    <div className="panel table-responsive">
      <table className="table table-hover align-middle mb-0">
        <thead><tr><th>Name</th><th>Phone</th><th>Status</th>{showCreator && <th>Creator</th>}<th className="text-end">Actions</th></tr></thead>
        <tbody>
          {leads.map((l) => (
            <tr key={l.id}>
              <td><Link to={`/leads/${l.id}`}>{l.name}</Link></td>
              <td className="text-nowrap">{l.country_code} {l.phone}</td>
              <td><span className={`status status-${l.status.toLowerCase().replaceAll(' ', '-')}`}>{l.status}</span></td>
              {showCreator && <td>{l.creator}</td>}
              <td className="text-end text-nowrap">
                <button className="btn btn-sm btn-outline-secondary me-2" onClick={() => onEdit(l)}>Edit</button>
                <button className="btn btn-sm btn-outline-danger" onClick={() => onDelete(l)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}