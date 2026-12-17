import { useEffect, useId, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { HelpResources } from './HelpResources'
import { Button } from '../../../components/Button/Button'
import { Icon } from '../../../components/Icon/Icon'
import { Sheet } from '../../../components/Sheet/Sheet'
import { SidebarToggle } from '../../../components/SidebarNavigation/SidebarToggle'
import { useSidebarToggle } from '../../../components/SidebarNavigation/useSidebarToggle'
import type { GalleryCategory } from '../galleryItems'
import { BrandLogo } from '../../../components/BrandLogo/BrandLogo'
import { bbbBrand } from '../../../foundations/brands'
import type { SitePage } from '../useGalleryLocation'
import { sitePath } from '../useGalleryLocation'
import { SiteNavigation, followSiteLink } from '../../Site/SiteNavigation'
import { SiteSearch } from '../../Site/SiteSearch'
import { SectionNavigation } from '../../Site/SectionNavigation'
import { repositoryUrl } from '../../Site/SiteFooter'

type GalleryShellProps = {
  page: SitePage
  onPageNavigate: (page: SitePage) => void
  isolated?: boolean
  appearance?: ReactNode
  children: ReactNode
  category: GalleryCategory
  /** The example open on its own, if any. */
  item?: string
  onSection: (section: GalleryCategory) => void
  onItem: (id: string) => void
}

export function GalleryShell({ isolated, children, appearance, category, item, onSection, onItem, page, onPageNavigate }: GalleryShellProps) {
  const shellRef = useRef<HTMLDivElement>(null)
  const headerRef = useRef<HTMLElement>(null)
  const sidebarId = useId()
  const { collapsed, buttonRef, toggle } = useSidebarToggle()
  const [menuOpen, setMenuOpen] = useState(false)
  const mainRef = useRef<HTMLElement>(null)
  const menuRef = useRef<HTMLButtonElement>(null)
  const menuContentRef = useRef<HTMLDivElement>(null)
  // After navigating, focus moves to the content, back to the menu button, or to a group's heading.
  const pendingFocus = useRef<'content' | 'menu' | { group: string } | null>(null)
  const [focusRequest, setFocusRequest] = useState(0)
  // Slide the sidebar in only when arriving from the sidebar-less home page, not on a direct load.
  const previousPage = useRef(page)
  const sidebarEntering = previousPage.current === 'home' && page !== 'home'
  useEffect(() => { previousPage.current = page }, [page])

  useEffect(() => {
    const header = headerRef.current
    if (!header) return
    const observer = new ResizeObserver(() => {
      shellRef.current?.style.setProperty('--bbb-site-header-height', `${header.getBoundingClientRect().height}px`)
    })
    observer.observe(header)
    return () => observer.disconnect()
  }, [])

  // Let the sheet finish restoring its focus scope before moving to the content.
  // If resizing hides the menu trigger, dismissal also returns to the content.
  useEffect(() => {
    if (menuOpen || !pendingFocus.current) return
    let frame: number
    function restoreFocus() {
      if (menuContentRef.current) {
        frame = requestAnimationFrame(restoreFocus)
        return
      }
      frame = requestAnimationFrame(() => {
        const pending = pendingFocus.current
        const heading = typeof pending === 'object' && pending ? document.getElementById(`${pending.group}-title`) : null
        const target = heading
          ?? (pending === 'menu' && menuRef.current?.getClientRects().length ? menuRef.current : mainRef.current)
        // Navigation already set the scroll position; focusing must not move it under the sticky header.
        target?.focus({ preventScroll: true })
        heading?.scrollIntoView({ block: 'start' })
        pendingFocus.current = null
      })
    }
    frame = requestAnimationFrame(restoreFocus)
    return () => cancelAnimationFrame(frame)
  }, [menuOpen, category, page, item, focusRequest])

  /** Run a navigation, close the menu, and move focus once the new content renders. */
  function go(navigate: () => void, focus: 'content' | { group: string } = 'content') {
    pendingFocus.current = focus
    navigate()
    setMenuOpen(false)
    setFocusRequest(request => request + 1)
  }
  const navigatePage = (next: SitePage) => go(() => onPageNavigate(next))
  const navigateSection = (section: GalleryCategory) => go(() => onSection(section))
  const navigation = (label: string, compact?: boolean) => <SectionNavigation
    page={page} category={category} item={item} label={label} compact={compact}
    onPageNavigate={navigatePage} onSection={navigateSection} onItem={id => go(() => onItem(id))}
    onGroup={(section, group) => go(() => onSection(section), { group })} />
  const siteNavigation = <SiteNavigation page={page} category={category} item={item} onPageNavigate={navigatePage} onSection={navigateSection} />

  return (
    <div ref={shellRef} className="gallery-shell site-shell" data-page={page} data-sidebar-collapsed={collapsed || undefined}
      data-sidebar-entering={sidebarEntering || undefined}>
      <a className="gallery-skip-link" href="#main-content">
        Skip to content
      </a>
      <header ref={headerRef} className="gallery-topbar site-header">
        <div className="gallery-desktop-toggle">
          <a className="site-logo" href={sitePath('home')} aria-label="BBB home"
            onClick={event => followSiteLink(event, () => navigatePage('home'))}><BrandLogo brand={bbbBrand} decorative /></a>
        </div>
        <div className="gallery-mobile-menu">
          <Sheet
            side="start"
            title="Browse BBB"
            open={menuOpen}
            onOpenChange={open => {
              if (!open && !pendingFocus.current) pendingFocus.current = 'menu'
              setMenuOpen(open)
            }}
            trigger={
              <Button ref={menuRef} variant="ghost" iconOnly aria-label="Open navigation">
                <Icon name="menu" />
              </Button>
            }
          >
            <div ref={menuContentRef} className="gallery-navigation-sheet">
              {siteNavigation}
              {navigation('Section mobile navigation')}
              <HelpResources getStartedHref={sitePath('getting-started')} />
            </div>
          </Sheet>
        </div>
        <a className="site-logo site-logo--mobile" href={sitePath('home')} aria-label="BBB home"
          onClick={event => followSiteLink(event, () => navigatePage('home'))}><BrandLogo brand={bbbBrand} decorative /></a>
        {/* The top bar lists the sections; the sidebar lists the current section's contents. */}
        <div className="site-header__navigation">{siteNavigation}</div>
        <div className="site-header__tools">
          <SiteSearch />
          <a href={repositoryUrl} className="site-github" aria-label="BBB on GitHub">GitHub</a>
          {appearance}
        </div>
      </header>
      <aside
        id={sidebarId}
        className="gallery-sidebar site-sidebar bbb-sidebar-region"
        hidden={page === 'home'}
      >
        <div className="site-sidebar__heading">
          <a className="site-logo bbb-sidebar-reveal" data-hidden={collapsed || undefined} href={sitePath('home')} aria-label="BBB home"
            tabIndex={collapsed ? -1 : undefined} aria-hidden={collapsed || undefined}
            onClick={event => followSiteLink(event, () => navigatePage('home'))}><BrandLogo brand={bbbBrand} decorative /></a>
          <SidebarToggle collapsed={collapsed} controls={sidebarId} onToggle={toggle} buttonRef={buttonRef} /></div>
        {navigation('Section navigation', collapsed)}
        <div className="gallery-sidebar__help"><HelpResources compact={collapsed} getStartedHref={sitePath('getting-started')} /></div>
      </aside>
      <div className="gallery-workspace">
        <main ref={mainRef} id="main-content" className="gallery-main" data-isolated={isolated || undefined} tabIndex={-1}>
          {children}
        </main>
      </div>
    </div>
  )
}
