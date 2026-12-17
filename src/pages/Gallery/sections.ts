import type { IconName } from '../../components/Icon/Icon'
import { galleryItems } from './galleryItems'
import type { GalleryCategory, GalleryItem } from './galleryItems'

/**
 * The docs site's information architecture: the top bar lists sections, and the sidebar
 * lists the current section's groups. Every gallery item belongs to exactly one group of
 * its own category; tests/sections.spec.ts fails if one is missing or misfiled.
 */
export type SectionId = GalleryCategory
export type SectionGroup = { id: string; label: string; icon: IconName; description: string; items: string[] }
export type Section = { id: SectionId; label: string; description: string; groups: SectionGroup[] }

export const sections: Record<SectionId, Section> = {
  foundations: {
    id: 'foundations',
    label: 'Foundations',
    description: 'The choices behind the system: color, type, spacing, and interaction.',
    groups: [
      { id: 'essentials', label: 'Essentials', icon: 'layers', description: 'The visual language every component shares.',
        items: ['color', 'typography', 'spacing', 'surfaces', 'iconography', 'motion'] },
      { id: 'theming', label: 'Theming', icon: 'sparkles', description: 'Make the system yours: brands, modes, density, and fields.',
        items: ['themes', 'brand-workspace', 'customization', 'layout-density', 'field-variants'] },
      { id: 'guidelines', label: 'Guidelines', icon: 'list-checks', description: 'States, accessibility, writing, and every language.',
        items: ['interaction-states', 'theme-accessibility', 'content', 'internationalization'] },
    ],
  },
  components: {
    id: 'components',
    label: 'Components',
    description: 'Thoughtful defaults. Real interactions. Source you can make your own.',
    groups: [
      { id: 'actions', label: 'Actions', icon: 'mouse-pointer', description: 'Buttons, menus, and the commands people reach for.',
        items: ['button', 'button-group', 'toggle', 'toggle-group', 'link', 'copy-button', 'dropdown-menu', 'context-menu', 'toolbar', 'bulk-action-bar', 'keyboard-shortcut'] },
      { id: 'inputs', label: 'Inputs & forms', icon: 'pencil', description: 'Fields and choices for every kind of answer.',
        items: ['text-field', 'textarea', 'password-field', 'search-field', 'number-field', 'verification-code', 'input-group', 'inline-edit',
          'select', 'native-select', 'combobox', 'multi-select', 'tag-entry', 'checkbox', 'checkbox-color', 'radio-group', 'switch',
          'slider', 'range-slider', 'calendar', 'date-picker', 'date-range-picker', 'time-picker', 'file-upload'] },
      { id: 'navigation', label: 'Navigation', icon: 'panels-top-left', description: 'Ways to move between places and views.',
        items: ['tabs', 'segmented-control', 'sidebar-navigation', 'navigation-menu', 'breadcrumbs', 'pagination', 'stepper', 'tree-view'] },
      { id: 'overlays', label: 'Overlays', icon: 'copy', description: 'Layers that open above the page and close cleanly.',
        items: ['dialog', 'confirmation-dialog', 'sheet', 'drawer', 'popover', 'hover-card', 'tooltip', 'command-palette', 'command-menu'] },
      { id: 'feedback', label: 'Feedback', icon: 'bell', description: 'Status, progress, and messages that keep people informed.',
        items: ['alert', 'banner', 'toast', 'notification-center', 'progress', 'loading-indicator', 'skeleton', 'status-indicator', 'empty-state'] },
      { id: 'data-display', label: 'Data display', icon: 'rows-2', description: 'Tables, lists, and details, arranged with care.',
        items: ['table', 'list-row', 'task-row', 'task-row-priority', 'description-list', 'card', 'avatar', 'avatar-group', 'badge',
          'filter-chips', 'filter-group', 'accordion', 'collapsible', 'code-block', 'media-preview'] },
      { id: 'layout', label: 'Layout & app', icon: 'monitor', description: 'The frame around your product and its everyday controls.',
        items: ['app-shell', 'page-header', 'split-pane', 'separator', 'settings-section', 'document-workspace-component', 'brand-logo',
          'theme-switcher', 'appearance-settings', 'account-menu', 'workspace-switcher'] },
    ],
  },
  patterns: {
    id: 'patterns',
    label: 'Patterns',
    description: 'Shared components, composed into complete experiences.',
    groups: [
      { id: 'apps', label: 'Apps & screens', icon: 'panels-top-left', description: 'Whole screens, from a full product to a settings page.',
        items: ['product-demo', 'workspace-shell', 'sidebar-dropdowns', 'collection', 'advanced-table', 'workspace-search', 'settings', 'profile-form'] },
      { id: 'in-context', label: 'In context', icon: 'scan', description: 'Component families shown in realistic layouts.',
        items: ['field-styles-in-context', 'navigation-in-context', 'data-in-context'] },
      { id: 'flows', label: 'Flows', icon: 'workflow', description: 'Multi-step journeys and the moments that need extra care.',
        items: ['authentication', 'onboarding', 'multi-step-form', 'unsaved-changes', 'page-recovery'] },
      { id: 'landing', label: 'Landing & motion', icon: 'sparkles', description: 'Expressive pages and purposeful motion.',
        items: ['maker-landing', 'artist-portfolio', 'entrance-sequence', 'project-selection', 'image-reveal', 'scroll-story'] },
    ],
  },
}

export const sectionOrder: SectionId[] = ['foundations', 'components', 'patterns']
export const isSectionId = (value: unknown): value is SectionId => typeof value === 'string' && Object.hasOwn(sections, value)

const itemsById = new Map(galleryItems.map(item => [item.id, item]))
/** A group's items, in the group's order. Unknown ids are skipped, so a typo never crashes the site. */
export const groupItems = (group: SectionGroup): GalleryItem[] =>
  group.items.flatMap(id => itemsById.get(id) ?? [])
export const groupOf = (itemId: string): SectionGroup | undefined =>
  sectionOrder.flatMap(id => sections[id].groups).find(group => group.items.includes(itemId))
