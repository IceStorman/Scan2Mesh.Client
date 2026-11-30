interface FilterOption<TValue extends string> {
  value: TValue
  label: string
}

interface FilterSelectProps<TValue extends string> {
  value: TValue | null
  options: readonly FilterOption<TValue>[]
  onChange: (value: TValue | null) => void
  allLabel: string
  label: string
}

export function FilterSelect<TValue extends string>({ value, options, onChange, allLabel, label }: FilterSelectProps<TValue>) {
  return (
    <label>
      <span className="visually-hidden">{label}</span>
      <select value={value ?? ''} onChange={(e) => onChange(e.target.value === '' ? null : (e.target.value as TValue))}>
        <option value="">{allLabel}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    </label>
  )
}
