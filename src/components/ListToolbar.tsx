import type { ReactNode } from 'react'
import styles from '../styles/components/ListToolbar.module.css'

interface ListToolbarProps {
  children: ReactNode
  actions?: ReactNode
}

export function ListToolbar({ children, actions }: ListToolbarProps) {
  return (
    <div className={styles.toolbar}>
      {children}
      {actions && <div className={styles.actions}>{actions}</div>}
    </div>
  )
}
