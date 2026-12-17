import type { FieldVariant } from '../../../components/FormField/FieldSurface'

export const fieldStyles: { value: FieldVariant; label: string; description: string }[] = [
  { value: 'outlined', label: 'Outlined', description: 'The default. White fields with a soft edge for everyday forms, dialogs and settings.' },
  { value: 'filled', label: 'Filled', description: 'Floating inset labels for short, prominent forms such as sign-in or checkout.' },
  { value: 'subtle', label: 'Subtle', description: 'A muted fill without an edge, for filters, toolbars and side panels.' },
  { value: 'plain', label: 'Plain', description: 'No chrome until hover or focus, for inline editing of titles and cells.' },
]
