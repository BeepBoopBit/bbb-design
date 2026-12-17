import type { MouseEvent } from 'react'
import type { SitePage } from '../Gallery/useGalleryLocation'
import { pageSection, sectionPath, sitePath } from '../Gallery/useGalleryLocation'
import { sectionOrder, sections } from '../Gallery/sections'
import type { GalleryCategory } from '../Gallery/galleryItems'

export type SiteNavigationProps = {
  page: SitePage
  category: GalleryCategory
  /** An example open on its own, which makes its section the current location rather than the page. */
  item?: string
  onPageNavigate: (page: SitePage) => void
  onSection: (section: GalleryCategory) => void
}

export function followSiteLink(event: MouseEvent<HTMLAnchorElement>, navigate: () => void) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  navigate()
}

/** The top bar: the site's sections. The sidebar lists the current section's contents. */
export function SiteNavigation({ page, category, item, onPageNavigate, onSection }: SiteNavigationProps) {
  const current = pageSection(page, category)
  return <nav className="site-navigation" aria-label="Site navigation">
    <a href={sitePath('home')} aria-current={page === 'home' ? 'page' : undefined}
      onClick={event => followSiteLink(event, () => onPageNavigate('home'))}>Home</a>
    <a href={sitePath('getting-started')} aria-current={current === 'getting-started' ? 'page' : undefined}
      onClick={event => followSiteLink(event, () => onPageNavigate('getting-started'))}>Get started</a>
    {sectionOrder.map(id => <a key={id} href={sectionPath(id)}
      // A section's overview is the page; inside it, the section is the current location.
      aria-current={current === id ? (page === 'gallery' && !item ? 'page' : 'location') : undefined}
      onClick={event => followSiteLink(event, () => onSection(id))}>
      {sections[id].label}
    </a>)}
    <a href={sitePath('themes')} aria-current={current === 'themes' ? 'page' : undefined}
      onClick={event => followSiteLink(event, () => onPageNavigate('themes'))}>Themes</a>
  </nav>
}
