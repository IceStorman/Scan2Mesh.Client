import type { ReactNode } from 'react'
import styles from '../styles/components/ListToolbar.module.css'

interface ListToolbarProps {
  search: ReactNode
  summary?: ReactNode
  controls?: ReactNode
}

export function ListToolbar({ search, summary, controls }: ListToolbarProps) {
  return (
    <div className={styles.toolbar}>
      {search}
      <div className={styles.controls}>
        <span className="muted">{summary}</span>
        {controls}
      </div>
    </div>
  )
}
