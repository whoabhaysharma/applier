import { Routes, Route, Link } from 'react-router-dom'
import ApplicationsPage from './pages/ApplicationsPage'
import ApplicationDetailPage from './pages/ApplicationDetailPage'

export default function App() {
  return (
    <div className="app">
      <div className="local-banner">Data is stored locally on your machine — nothing is uploaded to the cloud.</div>
      <nav className="navbar">
        <Link to="/" className="navbar-brand">Applier Dashboard</Link>
        <span className="navbar-tag">Application Tracker</span>
      </nav>
      <main className="container">
        <Routes>
          <Route path="/" element={<ApplicationsPage />} />
          <Route path="/application/:id" element={<ApplicationDetailPage />} />
        </Routes>
      </main>
    </div>
  )
}
