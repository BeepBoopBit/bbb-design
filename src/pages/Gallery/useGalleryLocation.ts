import { useEffect, useState } from 'react'
import { galleryItems } from './galleryItems'
import type { GalleryCategory } from './galleryItems'
import { componentPages, isComponentPage } from '../ComponentDocs/componentRoutes'
import type { ComponentPage } from '../ComponentDocs/componentRoutes'
import { isSectionId, sectionOrder } from './sections'

/** 'gallery' is a section page (Foundations, Components or Patterns); `category` says which. */
export type SitePage = 'home' | 'gallery' | 'getting-started' | 'themes' | ComponentPage
const base = import.meta.env.BASE_URL
export const sectionPath = (section: GalleryCategory) => `${base}${section}`
export const sitePath = (page: SitePage) =>
  page === 'home' ? base : page === 'gallery' ? sectionPath('components') : isComponentPage(page) ? `${base}components/${page}` : `${base}${page}`
/** Where an item lives: its documentation page, or its example within its section. */
export function examplePath(id: string) {
  if (isComponentPage(id)) return sitePath(id)
  const item = galleryItems.find(entry => entry.id === id)
  return `${sectionPath(item?.category ?? 'components')}?item=${encodeURIComponent(id)}`
}
/** The section a page belongs to, for highlighting the top bar and choosing the sidebar. */
export function pageSection(page: SitePage, category: GalleryCategory): GalleryCategory | 'getting-started' | 'themes' | undefined {
  return page === 'home' ? undefined : page === 'getting-started' || page === 'themes' ? page : isComponentPage(page) ? 'components' : category
}

type GalleryLocation = { page: SitePage; category: GalleryCategory; query: string; item?: string }
const trimmed = (path: string) => path.replace(/\/$/, '')

/** /gallery, /?item=…, or a section URL that still names its category. */
function isLegacyUrl() {
  const params = new URLSearchParams(window.location.search)
  const pathname = trimmed(window.location.pathname)
  return pathname === `${base}gallery` || params.has('category') || params.get('item') === 'brand-workspace'
    || (pathname === trimmed(base) && (params.has('item') || params.has('q')))
}

function readLocation(): GalleryLocation {
  const params = new URLSearchParams(window.location.search)
  const pathname = trimmed(window.location.pathname)
  const entry = galleryItems.find(item => item.id === params.get('item'))
  const query = params.get('q') ?? ''
  const componentPage = (Object.keys(componentPages) as ComponentPage[]).find(id => pathname === sitePath(id))
  if (componentPage) return { page: componentPage, category: 'components', query: '' }
  if (pathname === sitePath('getting-started')) return { page: 'getting-started', category: 'components', query: '' }
  // The theme studio replaced the Foundations brand workspace example.
  if (pathname === sitePath('themes') || params.get('item') === 'brand-workspace') return { page: 'themes', category: 'components', query: '' }
  const pathSection = sectionOrder.find(id => pathname === sectionPath(id))
  // Older links used /gallery?category=…; they still resolve to the matching section.
  const legacy = isLegacyUrl()
  if (!pathSection && !legacy) return { page: 'home', category: 'components', query: '' }
  const requested = params.get('category')
  const category = entry?.category ?? pathSection ?? (isSectionId(requested) ? requested : 'components')
  return { page: 'gallery', category, query, item: entry?.id }
}

function locationUrl(location: GalleryLocation) {
  const url = new URL(window.location.href)
  url.pathname = location.page === 'gallery' ? sectionPath(location.category) : sitePath(location.page)
  for (const key of ['category', 'q', 'product', 'item']) url.searchParams.delete(key)
  if (location.page === 'gallery') {
    if (location.query) url.searchParams.set('q', location.query)
    if (location.item) url.searchParams.set('item', location.item)
  }
  return url
}

export function useGalleryLocation() {
  const [location, setLocation] = useState(readLocation)
  useEffect(() => {
    // Rewrite older /gallery links to the section URL they now mean. Only those: other pages,
    // such as the /product app, are not this router's to change.
    if (isLegacyUrl()) {
      const canonical = locationUrl(readLocation())
      canonical.hash = window.location.hash
      if (canonical.href !== window.location.href) window.history.replaceState(null, '', canonical)
    }
    const restore = () => setLocation(readLocation())
    window.addEventListener('popstate', restore)
    return () => window.removeEventListener('popstate', restore)
  }, [])
  function navigate(patch: Partial<GalleryLocation>, replace = false) {
    const next = { ...location, ...patch }
    const url = locationUrl(next)
    url.hash = ''
    if (url.href !== window.location.href) window.history[replace ? 'replaceState' : 'pushState'](null, '', url)
    setLocation(next)
    if (next.page !== location.page || next.category !== location.category || next.item !== location.item) window.scrollTo(0, 0)
  }
  return { ...location, navigate }
}

export type GalleryLocationState = ReturnType<typeof useGalleryLocation>
