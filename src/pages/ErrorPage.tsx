import { isRouteErrorResponse, Link, useRouteError } from 'react-router'

function describe(error: unknown) {
  if (isRouteErrorResponse(error)) return `${error.status} ${error.statusText}`
  if (error instanceof Error) return error.message
  return String(error)
}

export function ErrorPage() {
  const error = useRouteError()

  return (
    <main className="page">
      <section className="panel">
        <h1 className="panel-title">Something went wrong</h1>
        <p className="error" role="alert">{describe(error)}</p>
        <p className="muted">
          <button type="button" onClick={() => window.location.reload()}>Reload page</button>{' '}
          or <Link to="/scans" reloadDocument>go to all scans</Link>
        </p>
      </section>
    </main>
  )
}
