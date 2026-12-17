import type { IconName } from '../../components/Icon/Icon'

/** The studio's parts, in page order. The sidebar links to each heading. */
export const studioSections: { id: string; label: string; icon: IconName }[] = [
  { id: 'theme-library', label: 'Your themes', icon: 'palette' },
  { id: 'theme-colors', label: 'Colors', icon: 'sparkles' },
  { id: 'theme-shape', label: 'Shape & type', icon: 'layers' },
  { id: 'theme-preview', label: 'Preview & contrast', icon: 'eye' },
  { id: 'theme-advanced', label: 'Advanced tokens', icon: 'sliders-horizontal' },
  { id: 'theme-export', label: 'Export & share', icon: 'download' },
]
