import type { SortOption } from '../hooks/useListParams'

interface SortSelectProps<TKey extends string, TField extends string> {
  value: TKey
  options: Record<TKey, SortOption<TField>>
  onChange: (value: TKey) => void
  label?: string
}

export function SortSelect<TKey extends string, TField extends string>({
  value,
  options,
  onChange,
  label = 'Sort',
}: SortSelectProps<TKey, TField>) {
  return (
    <label>
      <span className="visually-hidden">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value as TKey)}>
        {(Object.entries(options) as [TKey, SortOption<TField>][]).map(([key, option]) => (
          <option key={key} value={key}>{option.label}</option>
        ))}
      </select>
    </label>
  )
}
