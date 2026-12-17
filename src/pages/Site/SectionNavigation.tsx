import { SidebarNavigation } from '../../components/SidebarNavigation/SidebarNavigation'
import type { SidebarNavigationGroup } from '../../components/SidebarNavigation/SidebarNavigation'
import { isComponentPage } from '../ComponentDocs/componentRoutes'
import type { GalleryCategory } from '../Gallery/galleryItems'
import { groupItems, groupOf, sections } from '../Gallery/sections'
import { examplePath, pageSection, sectionPath } from '../Gallery/useGalleryLocation'
import type { SitePage } from '../Gallery/useGalleryLocation'
import { guideHeadingId } from '../GetStarted/guideHeadings'
import guide from '../../../docs/ADOPTION.md?raw'
import { studioSections } from '../Themes/studioSections'

const guideChapters = [...guide.matchAll(/^## (.+)$/gm)].map(match => match[1].trim())
const guideGroups: SidebarNavigationGroup[] = [{
  id: 'guide', label: 'Guide', icon: 'file-text',
  items: guideChapters.map(chapter => ({ id: guideHeadingId(chapter), label: chapter, href: `#${guideHeadingId(chapter)}` })),
}]

export type SectionNavigationProps = {
  page: SitePage
  category: GalleryCategory
  item?: string
  label: string
  /** The icon rail: one entry per group, instead of every page. */
  compact?: boolean
  onSection: (section: GalleryCategory) => void
  onItem: (id: string) => void
  onPageNavigate: (page: SitePage) => void
  onGroup: (section: GalleryCategory, group: string) => void
}

/** The sidebar: the current section's groups and their pages. */
export function SectionNavigation({ page, category, item, label, compact, onSection, onItem, onPageNavigate, onGroup }: SectionNavigationProps) {
  const current = pageSection(page, category)
  if (!current) return null
  if (current === 'getting-started') {
    return compact
      ? <SidebarNavigation label={label} compact groups={[{ id: 'guide', items: [{ id: 'guide', label: 'Guide', icon: 'file-text', href: '#main-content' }] }]} currentId="guide" />
      : <SidebarNavigation label={label} groups={guideGroups} className="site-section-navigation" />
  }
  if (current === 'themes') {
    // The studio is one page: its parts link to their headings, the rail shows one icon for each.
    const items = studioSections.map(part => ({ id: part.id, label: part.label, href: `#${part.id}`, ...(compact ? { icon: part.icon } : {}) }))
    return compact
      ? <SidebarNavigation label={label} compact groups={[{ id: 'studio', items }]} />
      : <SidebarNavigation label={label} groups={[{ id: 'studio', label: 'Theme studio', items }]} className="site-section-navigation" />
  }
  const section = sections[current]
  const currentItem = isComponentPage(page) ? page : item
  if (compact) {
    const currentGroup = currentItem ? groupOf(currentItem)?.id : 'overview'
    return <SidebarNavigation label={label} compact currentId={currentGroup}
      groups={[{ id: 'groups', items: [
        { id: 'overview', label: `${section.label} overview`, icon: 'layout-grid', href: sectionPath(section.id) },
        ...section.groups.map(group => ({ id: group.id, label: group.label, icon: group.icon, href: `${sectionPath(section.id)}#${group.id}-title` })),
      ] }]}
      onNavigate={id => id === 'overview' ? onSection(section.id) : onGroup(section.id, id)} />
  }
  const groups: SidebarNavigationGroup[] = [
    { id: 'overview', items: [{ id: 'overview', label: 'Overview', href: sectionPath(section.id) }] },
    ...section.groups.map(group => ({
      id: group.id,
      label: group.label,
      items: groupItems(group).map(entry => ({ id: entry.id, label: entry.name, href: examplePath(entry.id) })),
    })),
  ]
  return <SidebarNavigation label={label} groups={groups} className="site-section-navigation"
    currentId={currentItem ?? (page === 'gallery' ? 'overview' : undefined)}
    onNavigate={id => {
      if (id === 'overview') onSection(section.id)
      else if (isComponentPage(id)) onPageNavigate(id)
      else onItem(id)
    }} />
}
