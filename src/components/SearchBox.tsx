import { useState, type SubmitEvent } from 'react'
import styles from '../styles/components/SearchBox.module.css'

interface SearchBoxProps {
  value: string
  onSearch: (value: string) => void
  placeholder?: string
  label?: string
  busy?: boolean
}

export function SearchBox({ value, onSearch, placeholder = 'Search…', label = 'Search', busy = false }: SearchBoxProps) {
  const [draft, setDraft] = useState(value)

  const submit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    onSearch(draft)
  }

  return (
    <form role="search" className={styles.search} onSubmit={submit}>
      <label className={styles.field}>
        <span className="visually-hidden">{label}</span>
        <input
          type="search"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={placeholder}
          maxLength={100}
        />
      </label>
      <button type="submit" disabled={busy}>Search</button>
    </form>
  )
}
