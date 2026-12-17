import { useState } from 'react'
import { ThemeSwitcher } from '../../../components/ThemeSwitcher/ThemeSwitcher'
import { AppearanceSettings } from '../../../components/AppearanceSettings/AppearanceSettings'
import { Button } from '../../../components/Button/Button'
import { Popover } from '../../../components/Popover/Popover'
import { Select } from '../../../components/Select/Select'
import { Icon } from '../../../components/Icon/Icon'
import type { Density, ThemeMode } from '../../../components/ThemeProvider/ThemeProvider'
import { useBrandOptions } from '../../Themes/themeStore'
import { sitePath } from '../useGalleryLocation'
import { followSiteLink } from '../../Site/SiteNavigation'
/** `brand` is a built-in brand ('bbb', 'soft') or the ID of a theme made in the studio. */
export type Appearance = { brand: string; mode: ThemeMode; density: Density }

export function GalleryAppearance({
  value,
  onChange,
  onOpenStudio,
}: {
  value: Appearance
  onChange: (value: Appearance) => void
  onOpenStudio?: () => void
}) {
  const options = useBrandOptions()
  const [open, setOpen] = useState(false)
  return (
    <div className="gallery-appearance-controls">
    <ThemeSwitcher value={value.mode} onChange={mode => onChange({ ...value, mode })} />
    <Popover
      open={open}
      onOpenChange={setOpen}
      title="Site appearance"
      trigger={
        <Button variant="secondary" size="sm" iconOnly aria-label="Appearance">
          <Icon name="settings" />
        </Button>
      }
    >
      <div className="field-preview">
        <Select
          label="Theme"
          value={options.some(option => option.id === value.brand) ? value.brand : 'bbb'}
          onChange={(brand) => onChange({ ...value, brand: String(brand) })}
          options={options}
        />
        <a className="gallery-appearance__studio" href={sitePath('themes')}
          onClick={event => onOpenStudio && followSiteLink(event, () => { setOpen(false); onOpenStudio() })}>Make your own theme</a>
        <AppearanceSettings mode={value.mode} onModeChange={mode => onChange({ ...value, mode })}
          density={value.density} onDensityChange={density => onChange({ ...value, density })} />
        <p className="preview-note">
          Applies across the site, including open overlays. Saved on this device.
        </p>
      </div>
    </Popover>
    </div>
  )
}
