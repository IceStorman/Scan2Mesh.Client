import { createBrowserRouter, Link, Outlet, RouterProvider } from 'react-router'
import { NotFoundPage } from './pages/NotFoundPage'
import { ScanDetailsPage } from './pages/ScanDetailsPage'
import { ScansListPage } from './pages/ScansListPage'

function Layout() {
  return (
    <>
      <nav className="topbar">
        <Link to="/" className="brand">Scan2Mesh</Link>
      </nav>
      <Outlet />
    </>
  )
}

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <ScansListPage /> },
      { path: '/scans/:id', element: <ScanDetailsPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])

function App() {
  return <RouterProvider router={router} />
}

export default App
