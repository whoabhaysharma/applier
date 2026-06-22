import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'

export default function ApplicationDetailPage() {
  const { id } = useParams()
  const [app, setApp] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/applications/${id}`)
      .then(r => r.json())
      .then(data => { setApp(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [id])

  if (loading) return <p style={{ textAlign: 'center', padding: 40, color: '#888' }}>Loading...</p>
  if (!app) return (
    <div className="empty-state">
      <h2>Application not found</h2>
      <Link to="/" className="back-link">← Back to applications</Link>
    </div>
  )

  return (
    <>
      <Link to="/" className="back-link">← Back to applications</Link>
      <div className="detail-card">
        <div className="detail-header">
          <div>
            <h1>{app.job_title}</h1>
            <div className="detail-company">{app.company}</div>
          </div>
        </div>

        <div className="detail-meta">
          <span className="detail-label">Date</span>
          <span className="detail-value">{app.date}</span>

          <span className="detail-label">Location</span>
          <span className="detail-value">{app.location || '—'}</span>

          <span className="detail-label">Contact</span>
          <span className="detail-value">{app.contact_email || '—'}</span>

          <span className="detail-label">Method</span>
          <span className="detail-value">{app.method ? app.method.replace(/_/g, ' ') : '—'}</span>

          <span className="detail-label">Resume</span>
          <span className="detail-value">
            {app.resume_file ? (
              <a href={`/${app.resume_file}`} target="_blank" rel="noopener noreferrer">
                Open PDF
              </a>
            ) : '—'}
          </span>

          <span className="detail-label">Created</span>
          <span className="detail-value">{app.created_at || '—'}</span>

          <span className="detail-label">Updated</span>
          <span className="detail-value">{app.updated_at || '—'}</span>
        </div>

        {app.notes && (
          <>
            <div className="detail-section-title">Notes</div>
            <div className="notes-box">{app.notes}</div>
          </>
        )}

        {app.email_content && (
          <>
            <div className="detail-section-title">Email Sent</div>
            <div className="email-box">{app.email_content}</div>
          </>
        )}

        {app.resume_file && (
          <>
            <div className="detail-section-title">Resume PDF</div>
            <iframe
              className="resume-embed"
              src={`/${app.resume_file}`}
              title="Resume PDF"
            />
          </>
        )}
      </div>
    </>
  )
}
