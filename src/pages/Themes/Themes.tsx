import { useCallback, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { brandPresets } from '../../foundations/brands'
import type { BrandPreset } from '../../foundations/brands'
import { defaultSeeds, themeFonts } from '../../foundations/themeSeeds'
import type { FontId, NeutralTone, SidebarStyle, ThemeSeeds } from '../../foundations/themeSeeds'
import { useThemeAttributes } from '../../components/ThemeProvider/theme'
import { ThemeProvider } from '../../components/ThemeProvider/ThemeProvider'
import { Button } from '../../components/Button/Button'
import { Badge } from '../../components/Badge/Badge'
import { Banner } from '../../components/Banner/Banner'
import { Icon } from '../../components/Icon/Icon'
import { SegmentedControl } from '../../components/SegmentedControl/SegmentedControl'
import { Select } from '../../components/Select/Select'
import { Slider } from '../../components/Slider/Slider'
import { TextField } from '../../components/TextField/TextField'
import { BrandSample } from '../Gallery/branding/BrandSample'
import { BrandReview } from '../Gallery/branding/BrandReview'
import type { BrandReviewResult } from '../Gallery/branding/BrandReview'
import type { Appearance } from '../Gallery/components/GalleryAppearance'
import { SeedColorField } from './SeedColorField'
import { AdvancedTokens } from './AdvancedTokens'
import { ThemeExport } from './ThemeExport'
import { builtInThemes, loadThemeFonts, newThemeId, readShareCode, saveThemes, starters, themePreset, useThemes } from './themeStore'
import type { StudioTheme } from './themeStore'
import './Themes.css'

const fontOptions = (Object.keys(themeFonts) as FontId[]).map(id => ({ id, label: themeFonts[id].label }))
/** A free name: "Forest", then "Forest 2", "Forest 3"… */
function freeName(name: string, themes: StudioTheme[]) {
  const taken = new Set(themes.map(theme => theme.name))
  if (!taken.has(name)) return name
  let n = 2
  while (taken.has(`${name} ${n}`)) n++
  return `${name} ${n}`
}
/** What a built-in starts from when duplicated: the seeds closest to its look. */
const builtInSeeds: Record<string, ThemeSeeds> = { bbb: defaultSeeds, soft: starters[0].seeds }

function Section({ id, title, description, children }: { id: string; title: string; description?: string; children: ReactNode }) {
  return <section className="theme-section" aria-labelledby={id}>
    <h2 id={id} tabIndex={-1}>{title}</h2>
    {description && <p className="theme-section__description">{description}</p>}
    {children}
  </section>
}

/** A miniature of the theme: its sidebar, paper, heading font, a button in its shape, a chip, and its outcome colors. */
function ThemeThumbnail({ preset, mode }: { preset: BrandPreset; mode: 'light' | 'dark' }) {
  return <ThemeProvider brand={preset} mode={mode} className="theme-thumb" aria-hidden="true">
    <span className="theme-thumb__sidebar bbb-sidebar-region"><i data-current /><i /><i /></span>
    <span className="theme-thumb__main">
    <span className="theme-thumb__surface">
      <span className="theme-thumb__heading">Aa</span>
      <span className="theme-thumb__lines"><i /><i /></span>
    </span>
    <span className="theme-thumb__row">
      <span className="theme-thumb__button">Save</span>
      <span className="theme-thumb__chip">Today</span>
      <span className="theme-thumb__dots"><i data-tone="support" /><i data-tone="success" /><i data-tone="warning" /><i data-tone="danger" /></span>
    </span>
    </span>
  </ThemeProvider>
}

export default function Themes({ appearance, onAppearance }: { appearance: Appearance; onAppearance: (next: Appearance) => void }) {
  const themes = useThemes()
  const siteMode = useThemeAttributes()['data-bbb-mode'] as 'light' | 'dark'
  const [selectedId, setSelectedId] = useState(() =>
    themes.some(theme => theme.id === appearance.brand) || appearance.brand === 'soft' ? appearance.brand : themes[0]?.id ?? 'bbb')
  const [previewMode, setPreviewMode] = useState<'light' | 'dark'>()
  const mode = previewMode ?? siteMode
  const [status, setStatus] = useState('')
  const [removed, setRemoved] = useState<{ theme: StudioTheme; index: number; onSite: boolean }>()
  // A shared link carries a theme in ?share=; offer to keep it.
  const [incoming, setIncoming] = useState(() => {
    const code = new URLSearchParams(window.location.search).get('share')
    return code ? readShareCode(code) : null
  })
  const [review, setReview] = useState<BrandReviewResult>()
  const onReview = useCallback((result: BrandReviewResult) => setReview(result), [])

  const theme = themes.find(entry => entry.id === selectedId)
  const builtIn = builtInThemes.find(entry => entry.id === selectedId) ?? (theme ? undefined : builtInThemes[0])
  const preset = theme ? themePreset(theme) : brandPresets[builtIn!.id]
  const current = theme?.id ?? builtIn!.id
  // A deleted theme's ID resolves to Standard, so Standard is then the one on the site.
  const siteBrand = appearance.brand === 'soft' || themes.some(entry => entry.id === appearance.brand) ? appearance.brand : 'bbb'
  const onSite = siteBrand === current
  const ready = review?.brand === preset && review.ready

  // Once read, the shared theme leaves the address, so reloading doesn't offer it again.
  useEffect(() => {
    const url = new URL(window.location.href)
    if (!url.searchParams.has('share')) return
    url.searchParams.delete('share')
    window.history.replaceState(window.history.state, '', url)
  }, [])
  // Every card shows its theme's heading font, so the studio loads them all.
  useEffect(() => {
    for (const entry of [...starters, ...themes, ...(incoming ? [incoming] : [])]) loadThemeFonts(entry.seeds)
  }, [themes, incoming])

  function update(patch: Partial<StudioTheme>) {
    if (!theme) return
    saveThemes(themes.map(entry => entry.id === theme.id ? { ...entry, ...patch } : entry))
  }
  const setSeeds = (patch: Partial<ThemeSeeds>) => theme && update({ seeds: { ...theme.seeds, ...patch } })
  function add(next: StudioTheme, message: string) {
    const named = { ...next, name: freeName(next.name, themes) }
    saveThemes([...themes, named])
    setSelectedId(named.id)
    setRemoved(undefined)
    setStatus(message.replace('{name}', named.name))
  }
  function applyToSite(id: string, name: string) {
    onAppearance({ ...appearance, brand: id })
    setStatus(`${name} is now the site’s theme. Browse Foundations, Components, and Patterns to see it everywhere.`)
  }
  function remove() {
    if (!theme) return
    const index = themes.indexOf(theme)
    const wasOnSite = appearance.brand === theme.id
    saveThemes(themes.filter(entry => entry !== theme))
    if (wasOnSite) onAppearance({ ...appearance, brand: 'bbb' })
    setRemoved({ theme, index, onSite: wasOnSite })
    setSelectedId(themes[index + 1]?.id ?? themes[index - 1]?.id ?? 'bbb')
    setStatus(`${theme.name} was deleted.${wasOnSite ? ' The site is back on Standard.' : ''}`)
  }
  function undo() {
    if (!removed) return
    const next = [...themes]
    next.splice(removed.index, 0, removed.theme)
    saveThemes(next)
    if (removed.onSite) onAppearance({ ...appearance, brand: removed.theme.id })
    setSelectedId(removed.theme.id)
    setStatus(`${removed.theme.name} is back.`)
    setRemoved(undefined)
  }

  const libraryCard = (id: string, name: string, cardPreset: BrandPreset, detail: ReactNode) =>
    <li key={id}>
      <button type="button" className="theme-card" aria-pressed={current === id}
        onClick={() => { setSelectedId(id); setStatus('') }}>
        <ThemeThumbnail preset={cardPreset} mode={mode} />
        <span className="theme-card__name">{name}</span>
        <span className="theme-card__detail">{detail}</span>
      </button>
    </li>

  return <article className="themes-page">
    <header className="themes-hero">
      <span className="site-eyebrow">Theme studio</span>
      <h1>Make it yours.</h1>
      <p>Choose a few colors, how round things are, and your type. BBB works out every shade for light and dark, checks the contrast, and can wear your theme across this whole site. Themes are saved in this browser.</p>
    </header>

    {incoming && <Banner tone="info" title={`Someone shared “${incoming.name}” with you`} onDismiss={() => setIncoming(null)} dismissLabel="Dismiss shared theme"
      actions={<Button size="sm" onPress={() => { add(incoming, '{name} was added to your themes.'); setIncoming(null) }}>Add to my themes</Button>}>
      <ThemeThumbnail preset={themePreset(incoming)} mode={mode} />
    </Banner>}

    <Section id="theme-library" title="Your themes" description="Pick a theme to edit it. Using one on the site changes every page, including the demo product.">
      <ul className="theme-library" aria-label="Saved themes">
        {builtInThemes.map(entry => libraryCard(entry.id, entry.name, brandPresets[entry.id],
          siteBrand === entry.id ? <Badge tone="success" dot>On site</Badge> : <Badge>Built-in</Badge>))}
        {themes.map(entry => libraryCard(entry.id, entry.name, themePreset(entry),
          siteBrand === entry.id ? <Badge tone="success" dot>On site</Badge> : <Badge tone="accent">Yours</Badge>))}
      </ul>
      <h3 className="theme-subheading">Start from a preset</h3>
      <ul className="theme-starters" aria-label="Starting points">
        {starters.map(starter => {
          const starterPreset = themePreset({ id: `my-starter-${starter.id}`, name: starter.name, seeds: starter.seeds, overrides: { tokens: {}, light: {}, dark: {} } })
          return <li key={starter.id}>
            <button type="button" className="theme-card theme-card--starter" aria-label={`Create a theme from ${starter.name}`}
              onClick={() => add({ id: newThemeId(), name: starter.name, seeds: starter.seeds, overrides: { tokens: {}, light: {}, dark: {} } }, '{name} is ready to edit.')}>
              <ThemeThumbnail preset={starterPreset} mode={mode} />
              <span className="theme-card__name">{starter.name}<Icon name="plus" /></span>
              <span className="theme-card__detail">{starter.description}</span>
            </button>
          </li>
        })}
      </ul>
      {(status || removed) && <p className="theme-status" role="status">{status}
        {removed && <Button size="sm" variant="ghost" onPress={undo}>Undo</Button>}</p>}
    </Section>

    <div className="themes-studio">
      <div className="themes-studio__editor">
        <div className="theme-editing">
          {theme ? <>
            <TextField label="Theme name" value={theme.name} maxLength={60}
              onChange={event => update({ name: event.target.value })}
              onBlur={() => { if (!theme.name.trim()) update({ name: 'Untitled theme' }) }} />
            <div className="theme-actions">
              {onSite ? <Badge tone="success" dot>On site</Badge>
                : <Button onPress={() => applyToSite(theme.id, theme.name)}><Icon name="check" />Use on site</Button>}
              <Button variant="secondary" onPress={() => add({ ...structuredClone(theme), id: newThemeId(), name: `${theme.name} copy` }, '{name} was created.')}><Icon name="copy" />Duplicate</Button>
              <Button variant="ghost" onPress={remove}><Icon name="trash-2" />Delete</Button>
            </div>
          </> : <>
            <p className="theme-note"><strong>{builtIn!.name}</strong> is built in, so it can’t be edited. Duplicate it to make your own version.</p>
            <div className="theme-actions">
              {onSite ? <Badge tone="success" dot>On site</Badge>
                : <Button onPress={() => applyToSite(builtIn!.id, builtIn!.name)}><Icon name="check" />Use on site</Button>}
              <Button variant="secondary" onPress={() => add({ id: newThemeId(), name: `${builtIn!.name} copy`, seeds: builtInSeeds[builtIn!.id], overrides: { tokens: {}, light: {}, dark: {} } }, '{name} was created from its colors.')}>
                <Icon name="copy" />Duplicate {builtIn!.name}</Button>
            </div>
          </>}
        </div>

        <Section id="theme-colors" title="Colors" description="Five seeds, a grey, how colored the paper is, and how the sidebar stands apart. Hover, pressed, subtle, and dark-mode shades are worked out for you, then nudged until text stays readable.">
          {theme ? <div className="theme-seeds">
            <SeedColorField label="Accent" hint="Primary buttons, selection, focus." value={theme.seeds.accent} onChange={accent => setSeeds({ accent })} />
            <SeedColorField label="Supporting" hint="Information and current navigation." value={theme.seeds.support} onChange={support => setSeeds({ support })} />
            <SeedColorField label="Success" hint="Done, saved, ready." value={theme.seeds.success} onChange={success => setSeeds({ success })} />
            <SeedColorField label="Warning" hint="Needs a look soon." value={theme.seeds.warning} onChange={warning => setSeeds({ warning })} />
            <SeedColorField label="Danger" hint="Errors and destructive actions." value={theme.seeds.danger} onChange={danger => setSeeds({ danger })} />
            <SegmentedControl label="Greys" value={theme.seeds.neutral} onChange={neutral => setSeeds({ neutral: neutral as NeutralTone })} options={[
              { value: 'pure', label: 'Pure' }, { value: 'cool', label: 'Cool' }, { value: 'warm', label: 'Warm' }, { value: 'tinted', label: 'Tinted' },
            ]} />
            <Slider label="Background tint" minValue={0} maxValue={1} step={0.05} value={theme.seeds.tint} formatOptions={{ style: 'percent' }}
              disabled={theme.seeds.neutral === 'pure'}
              hint={theme.seeds.neutral === 'pure' ? 'Pure greys have no tint. Choose Cool, Warm, or Tinted.' : 'From nearly grey to clearly colored paper. Text contrast is kept either way.'}
              onChange={tint => setSeeds({ tint: tint as number })} />
            <SegmentedControl label="Sidebar" value={theme.seeds.sidebar} onChange={sidebar => setSeeds({ sidebar: sidebar as SidebarStyle })} options={[
              { value: 'match', label: 'Match' }, { value: 'tinted', label: 'Tinted' }, { value: 'dark', label: 'Dark' }, { value: 'accent', label: 'Accent' },
            ]} />
          </div> : <p className="theme-note">Duplicate {builtIn!.name} to choose its colors.</p>}
        </Section>

        <Section id="theme-shape" title="Shape & type" description="How round corners are, and the fonts for headings and everything else.">
          {theme ? <div className="theme-shape">
            <Slider label="Corner roundness" minValue={0} maxValue={2} step={0.05} value={theme.seeds.roundness}
              formatOptions={{ style: 'percent' }} hint="100% matches the Standard theme. 0% is square."
              onChange={roundness => setSeeds({ roundness: roundness as number })} />
            <Select label="Heading font" value={theme.seeds.headingFont} options={fontOptions} onChange={id => setSeeds({ headingFont: id as FontId })} />
            <Select label="Body font" value={theme.seeds.bodyFont} options={fontOptions} onChange={id => setSeeds({ bodyFont: id as FontId })} />
            <ThemeProvider brand={preset} mode={mode} className="theme-specimen">
              <span className="theme-specimen__heading">Plan the week ahead</span>
              <span className="theme-specimen__body">Quiet defaults, room for your own voice. 0123456789</span>
            </ThemeProvider>
          </div> : <p className="theme-note">Duplicate {builtIn!.name} to change its shape and type.</p>}
        </Section>

        <Section id="theme-advanced" title="Advanced tokens" description="Every design token, for the details seeds don’t cover. A value set here wins over the one from your seeds.">
          {theme ? <AdvancedTokens theme={theme} onChange={overrides => update({ overrides })} />
            : <p className="theme-note">Duplicate {builtIn!.name} to set tokens by hand.</p>}
        </Section>

        <Section id="theme-export" title="Export & share" description="Use the theme in your own app, or send it as a link.">
          <ThemeExport theme={theme} ready={ready} onImport={next => add(next, '{name} was imported.')} />
        </Section>
      </div>

      <aside className="themes-studio__preview" aria-label="Theme preview">
        <Section id="theme-preview" title="Preview & contrast">
          <SegmentedControl label="Preview mode" size="sm" value={mode} onChange={value => setPreviewMode(value as 'light' | 'dark')}
            options={[{ value: 'light', label: 'Light', icon: <Icon name="sun" /> }, { value: 'dark', label: 'Dark', icon: <Icon name="moon" /> }]} />
          <BrandSample brand={preset} mode={mode} density={appearance.density} />
          <BrandReview brand={preset} onReview={onReview} />
        </Section>
      </aside>
    </div>
  </article>
}
