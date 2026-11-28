import { Link } from 'react-router'

export function NotFoundPage() {
  return (
    <main className="page">
      <section className="panel">
        <h1 className="panel-title">Page not found</h1>
        <p className="muted">
          <Link to="/scans">Go to all scans</Link>
        </p>
      </section>
    </main>
  )
}
