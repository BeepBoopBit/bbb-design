import { Button } from '../../components/Button/Button'
import { Icon } from '../../components/Icon/Icon'
import { CommandPalette } from '../../components/CommandPalette/CommandPalette'
import { galleryItems } from '../Gallery/galleryItems'
import { examplePath, sectionPath, sitePath } from '../Gallery/useGalleryLocation'
import { sectionOrder, sections } from '../Gallery/sections'

const items = [
  { id: 'home', label: 'Home', group: 'Start here', href: sitePath('home'), keywords: ['overview', 'design system'] },
  { id: 'getting-started', label: 'Get started', group: 'Start here', href: sitePath('getting-started'), keywords: ['install', 'setup', 'docs', 'CLI'] },
  { id: 'themes', label: 'Theme studio', group: 'Start here', href: sitePath('themes'), keywords: ['theme', 'brand', 'colors', 'palette', 'customize', 'brand workspace', 'export'] },
  ...sectionOrder.map(id => ({ id: `section-${id}`, label: sections[id].label, group: 'Start here', href: sectionPath(id),
    description: sections[id].description, keywords: sections[id].groups.map(group => group.label) })),
  ...galleryItems.map(item => ({ id: item.id, label: item.name,
    group: item.category[0].toUpperCase() + item.category.slice(1), description: item.description,
    keywords: item.keywords, href: examplePath(item.id) })),
]

export function SiteSearch() {
  return <CommandPalette title="Search BBB" searchLabel="Search documentation and examples"
    placeholder="Find a component, pattern, or guide…" items={items} onAction={() => {}}
    trigger={<Button variant="secondary" className="site-search" aria-label="Search documentation">
      <Icon name="search" /><span>Search documentation…</span>
    </Button>} />
}
