import { useId } from 'react'
import { SearchIcon } from './icons'

interface SearchInputProps {
  value: string
  onChange: (value: string) => void
  label?: string
  placeholder?: string
}

export function SearchInput({
  value,
  onChange,
  label = 'Cari SPBU',
  placeholder = 'Nama atau alamat SPBU',
}: SearchInputProps) {
  const id = useId()

  return (
    <div className="search-field">
      <label className="search-field__label" htmlFor={id}>
        {label}
      </label>
      <div className="search-field__control">
        <span className="search-field__icon" aria-hidden="true">
          <SearchIcon />
        </span>
        <input
          id={id}
          className="search-field__input"
          type="search"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          autoComplete="off"
        />
      </div>
    </div>
  )
}
