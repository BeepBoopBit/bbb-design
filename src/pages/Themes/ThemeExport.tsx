import { useState } from 'react'
import { brandToCSS, parseBrand, serializeBrand } from '../../foundations/brandValidation'
import { themeFonts } from '../../foundations/themeSeeds'
import { Button } from '../../components/Button/Button'
import { CopyButton } from '../../components/CopyButton/CopyButton'
import { Textarea } from '../../components/Textarea/Textarea'
import { Icon } from '../../components/Icon/Icon'
import type { StudioTheme } from './themeStore'
import { exportPreset, shareCode, themeFromPreset } from './themeStore'
import { sitePath } from '../Gallery/useGalleryLocation'

function download(text: string, filename: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }))
  const link = document.createElement('a')
  link.href = url; link.download = filename; link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function ThemeExport({ theme, ready, onImport }: {
  theme?: StudioTheme
  /** Contrast review passed in both modes. */
  ready: boolean
  onImport: (theme: StudioTheme) => void
}) {
  const [json, setJson] = useState('')
  const [error, setError] = useState<string>()
  const preset = theme && exportPreset(theme)
  const shareUrl = theme && new URL(`${sitePath('themes')}?share=${shareCode(theme)}`, window.location.origin).href
  const webFonts = theme ? [...new Set([theme.seeds.headingFont, theme.seeds.bodyFont])]
    .map(id => themeFonts[id]).filter(font => 'google' in font).map(font => font.label) : []
  return <div className="theme-export">
    {preset && theme ? <>
      <p className="theme-note">
        {ready ? 'Take this theme into your own app, or send it to someone.' : 'Some contrast pairings still need attention. Fix them before exporting, or share the link to get a second opinion.'}
      </p>
      <div className="preview-row">
        <Button disabled={!ready} onPress={() => download(brandToCSS(preset), `${preset.id}.brand.css`, 'text/css')}><Icon name="download" />Download CSS</Button>
        <Button variant="secondary" disabled={!ready} onPress={() => download(serializeBrand(preset), `${preset.id}.brand.json`, 'application/json')}><Icon name="download" />Download JSON</Button>
        <CopyButton size="md" text={shareUrl!} label="Copy share link" />
      </div>
      <p className="theme-note">
        JSON is a BBB brand preset: pass it to <code>ThemeProvider</code> or <code>createBrand()</code>. CSS sets the same tokens for <code>data-bbb-brand="{preset.id}"</code>.
        {webFonts.length > 0 && <> Load {webFonts.join(' and ')} in your app; the files carry font names, not font files.</>}
      </p>
    </> : <p className="theme-note">Built-in themes ship with BBB. Duplicate one to export your own version.</p>}
    <Textarea label="Import a brand preset" hint="Paste JSON exported from this studio or written with createBrand()." value={json}
      error={error} onChange={event => { setJson(event.target.value); setError(undefined) }} />
    <div className="preview-row">
      <Button variant="secondary" disabled={!json.trim()} onPress={() => {
        try { onImport(themeFromPreset(parseBrand(json))); setJson(''); setError(undefined) }
        catch (reason) { setError(reason instanceof Error ? reason.message : 'This preset could not be read.') }
      }}><Icon name="upload" />Import as a new theme</Button>
    </div>
  </div>
}
