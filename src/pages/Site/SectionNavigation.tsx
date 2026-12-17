import { SidebarNavigation } from '../../components/SidebarNavigation/SidebarNavigation'
import type { SidebarNavigationGroup } from '../../components/SidebarNavigation/SidebarNavigation'
import { isComponentPage } from '../ComponentDocs/componentRoutes'
import type { GalleryCategory } from '../Gallery/galleryItems'
import { groupItems, sections } from '../Gallery/sections'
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
}

/** The sidebar: the current section's groups and their pages. */
export function SectionNavigation({ page, category, item, label, compact, onSection, onItem, onPageNavigate }: SectionNavigationProps) {
  const current = pageSection(page, category)
  if (!current) return null
  // One structure in both states: each group is an icon-led section, so collapsing to the
  // rail keeps every icon where it was and only folds the text away.
  const className = compact ? undefined : 'site-section-navigation'
  if (current === 'getting-started') {
    return <SidebarNavigation label={label} compact={compact} className={className}
      groups={[{ id: 'guide', items: [{ id: 'guide', label: 'Guide', icon: 'file-text', children: guideGroups[0].items }] }]} />
  }
  if (current === 'themes') {
    // The studio is one page: its parts link to their headings.
    const items = studioSections.map(part => ({ id: part.id, label: part.label, href: `#${part.id}`, icon: part.icon }))
    return <SidebarNavigation label={label} compact={compact} className={className} groups={[{ id: 'studio', label: 'Theme studio', items }]} />
  }
  const section = sections[current]
  const currentItem = isComponentPage(page) ? page : item
  const navigate = (id: string) => {
    if (id === 'overview') onSection(section.id)
    else if (isComponentPage(id)) onPageNavigate(id)
    else onItem(id)
  }
  return <SidebarNavigation label={label} compact={compact} className={className}
    currentId={currentItem ?? (page === 'gallery' ? 'overview' : undefined)}
    groups={[
      { id: 'overview', items: [{ id: 'overview', label: compact ? `${section.label} overview` : 'Overview', icon: 'layout-grid', href: sectionPath(section.id) }] },
      { id: 'groups', items: section.groups.map(group => ({ id: group.id, label: group.label, icon: group.icon,
        children: groupItems(group).map(entry => ({ id: entry.id, label: entry.name, href: examplePath(entry.id) })) })) },
    ]}
    onNavigate={navigate} />
}
