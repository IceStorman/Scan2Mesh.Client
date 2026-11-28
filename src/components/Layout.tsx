import { Link, Outlet } from 'react-router'
import styles from '../styles/components/Layout.module.css'

export function Layout() {
  return (
    <>
      <nav className={styles.topbar}>
        <Link to="/scans" className={styles.brand}>Scan2Mesh</Link>
      </nav>
      <Outlet />
    </>
  )
}
