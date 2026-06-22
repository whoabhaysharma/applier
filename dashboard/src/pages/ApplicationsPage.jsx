import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

export default function ApplicationsPage() {
  const [apps, setApps] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/applications')
      .then(r => r.json())
      .then(data => { setApps(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  if (loading) return <p style={{ textAlign: 'center', padding: 40, color: '#888' }}>Loading...</p>

  return (
    <>
      <div className="page-header">
        <h1>Applications</h1>
        <span className="count-badge">{apps.length} total</span>
      </div>
      {apps.length === 0 ? (
        <div className="empty-state">
          <h2>No applications yet</h2>
          <p>Run the job-apply workflow to start tracking applications here.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Company</th>
                <th>Job Title</th>
                <th>Location</th>
                <th>Method</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {apps.map(app => (
                <tr key={app.id}>
                  <td className="date-cell">{app.date}</td>
                  <td className="company-cell">{app.company}</td>
                  <td className="job-cell">
                    {app.job_title}
                    {app.contact_email && <small>{app.contact_email}</small>}
                  </td>
                  <td>{app.location || '—'}</td>
                  <td className="method-cell">{app.method ? app.method.replace(/_/g, ' ') : '—'}</td>
                  <td>
                    <Link to={`/application/${app.id}`} className="view-link">View →</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
