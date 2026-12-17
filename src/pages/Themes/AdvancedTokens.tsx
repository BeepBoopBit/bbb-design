import { useMemo, useState } from 'react'
import { brandTokenNames, brandTokens, foundationTokens } from '../../foundations/brands'
import type { ThemeTokens } from '../../foundations/brands'
import { brandFromSeeds, noOverrides } from '../../foundations/themeSeeds'
import type { ThemeOverrides } from '../../foundations/themeSeeds'
import { resolveBrandValue, validateBrand } from '../../foundations/brandValidation'
import { SegmentedControl } from '../../components/SegmentedControl/SegmentedControl'
import { SearchField } from '../../components/SearchField/SearchField'
import { Button } from '../../components/Button/Button'
import { Badge } from '../../components/Badge/Badge'
import type { StudioTheme } from './themeStore'
import { themePreset } from './themeStore'

type Scope = 'light' | 'dark' | 'tokens'
const isColor = (name: string) => name.startsWith('--bbb-color-') || /^--bbb-brand-(ink|accent|support|tint|paper)$/.test(name)
const pageSize = 40

/** Every token, for anyone who needs to set one by hand. Hand-set values win over the seeds. */
export function AdvancedTokens({ theme, onChange }: { theme: StudioTheme; onChange: (overrides: ThemeOverrides) => void }) {
  const [scope, setScope] = useState<Scope>('light')
  const [query, setQuery] = useState('')
  const [showAll, setShowAll] = useState(false)
  // Values from the seeds alone: what each token returns to when its own value is cleared.
  const generated = useMemo(() => {
    const preset = brandFromSeeds({ ...theme, overrides: noOverrides() })
    return {
      light: { ...foundationTokens, ...brandTokens(preset, 'light') },
      dark: { ...foundationTokens, ...brandTokens(preset, 'dark') },
      tokens: { ...foundationTokens, ...preset.tokens },
    } satisfies Record<Scope, ThemeTokens>
  }, [theme])
  const names = brandTokenNames.filter(name => (scope === 'tokens' ? !isColor(name) : isColor(name))
    && name.includes(query.trim().toLowerCase().replace(/^-*/, '')))
  const shown = showAll ? names : names.slice(0, pageSize)
  const effective: ThemeTokens = { ...generated[scope], ...theme.overrides[scope] }
  const swatch = (name: keyof ThemeTokens) => {
    try { return resolveBrandValue(effective[name] ?? '', effective) } catch { return 'transparent' }
  }
  const edited = Object.keys(theme.overrides.tokens).length + Object.keys(theme.overrides.light).length + Object.keys(theme.overrides.dark).length

  function set(name: keyof ThemeTokens, value: string | undefined): string | undefined {
    const map = { ...theme.overrides[scope] }
    if (value === undefined || value.trim() === '' || value.trim() === generated[scope][name]) delete map[name]
    else map[name] = value.trim()
    const overrides = { ...theme.overrides, [scope]: map }
    const issue = validateBrand(themePreset({ ...theme, overrides })).find(issue => issue.path.endsWith(name))
    if (issue) return issue.message
    onChange(overrides)
  }

  return <div className="theme-tokens">
    <div className="theme-tokens__controls">
      <SegmentedControl label="Token set" value={scope} onChange={value => { setScope(value as Scope); setShowAll(false) }} options={[
        { value: 'light', label: 'Light colors' }, { value: 'dark', label: 'Dark colors' }, { value: 'tokens', label: 'Type, shape & motion' },
      ]} />
      <SearchField label="Filter tokens" value={query} onChange={value => { setQuery(value); setShowAll(false) }} placeholder="accent, radius, font…" />
    </div>
    <p className="theme-note" role="status">
      {names.length} token{names.length === 1 ? '' : 's'}{edited ? ` · ${edited} set by hand across the theme` : ''}. Leave a value empty to use the one from your seeds.
    </p>
    {edited > 0 && <Button size="sm" variant="ghost" onPress={() => onChange(noOverrides())}>Clear all hand-set tokens</Button>}
    <ul className="theme-tokens__list">
      {shown.map(name => <TokenRow key={`${scope}-${name}-${theme.overrides[scope][name] ?? ''}`} name={name}
        swatch={scope !== 'tokens' ? swatch(name) : undefined} generated={generated[scope][name] ?? ''} value={theme.overrides[scope][name]}
        onCommit={value => set(name, value)} />)}
    </ul>
    {names.length > shown.length && <Button size="sm" variant="secondary" onPress={() => setShowAll(true)}>Show all {names.length} tokens</Button>}
  </div>
}

function TokenRow({ name, swatch, generated, value, onCommit }: {
  name: keyof ThemeTokens
  /** The resolved color, for color tokens. */
  swatch?: string
  generated: string
  value?: string
  onCommit: (value: string | undefined) => string | undefined
}) {
  const [draft, setDraft] = useState(value ?? '')
  const [error, setError] = useState<string>()
  const commit = () => { if (draft !== (value ?? '')) setError(onCommit(draft)) }
  const inputId = `token-${name.slice(2)}`
  return <li className="theme-token" data-edited={value !== undefined || undefined}>
    <div className="theme-token__name"><label htmlFor={inputId}><code>{name}</code></label>{value !== undefined && <Badge tone="accent">Set by hand</Badge>}</div>
    <div className="theme-token__value">
      {swatch !== undefined && <span className="theme-token__swatch" aria-hidden="true" style={{ background: swatch }} />}
      <input id={inputId} className="theme-token__input" value={draft} placeholder={generated} spellCheck={false} autoComplete="off"
        aria-invalid={error ? true : undefined} aria-describedby={error ? `${inputId}-error` : undefined}
        onChange={event => { setDraft(event.target.value); setError(undefined) }} onBlur={commit}
        onKeyDown={event => { if (event.key === 'Enter') commit() }} />
      {value !== undefined && <Button size="sm" variant="ghost" onPress={() => { setDraft(''); setError(onCommit(undefined)) }}
        aria-label={`Reset ${name}`}>Reset</Button>}
    </div>
    {error && <p id={`${inputId}-error`} className="theme-token__error">{error}</p>}
  </li>
}
