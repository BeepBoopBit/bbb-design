import { useState } from 'react'
import { TextField } from '../../components/TextField/TextField'
import { isHexColor } from '../../foundations/themeSeeds'

/** A seed color: the system picker for browsing, a hex field for exact values. */
export function SeedColorField({ label, hint, value, onChange }: {
  label: string
  hint: string
  value: string
  onChange: (value: string) => void
}) {
  const [draft, setDraft] = useState<string | null>(null)
  const [error, setError] = useState<string>()
  const commit = (next: string) => {
    const normalized = (next.trim().startsWith('#') ? next.trim() : `#${next.trim()}`).toLowerCase()
    if (isHexColor(normalized)) { onChange(normalized); setDraft(null); setError(undefined) }
    else setError('Use a hex color, like #555de3.')
  }
  return <div className="theme-seed">
    <input type="color" className="theme-seed__swatch" aria-label={`${label} picker`} value={value.length === 4
      ? `#${[...value.slice(1)].map(ch => ch + ch).join('')}` : value}
      onChange={event => { setDraft(null); setError(undefined); onChange(event.target.value) }} />
    <TextField label={label} hint={hint} error={error} value={draft ?? value} spellCheck={false} autoComplete="off"
      onChange={event => { setDraft(event.target.value); setError(undefined); if (isHexColor(event.target.value)) onChange(event.target.value.toLowerCase()) }}
      onBlur={() => { if (draft !== null) commit(draft) }}
      onKeyDown={event => { if (event.key === 'Enter' && draft !== null) commit(draft) }} />
  </div>
}
