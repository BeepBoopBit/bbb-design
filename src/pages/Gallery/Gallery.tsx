import type { GalleryLocationState } from './useGalleryLocation'
import { useEffect, useRef } from 'react'
import { Button } from '../../components/Button/Button'
import { EmptyState } from '../../components/EmptyState/EmptyState'
import { Icon } from '../../components/Icon/Icon'
import { SearchField } from '../../components/SearchField/SearchField'
import { GallerySection } from './components/GallerySection'
import { GalleryCard } from './components/GalleryCard'
import { galleryItems } from './galleryItems'
import { groupItems, sections } from './sections'
import './Gallery.css'

function GalleryEmptyState({ section, onReset }: { section: string; onReset: () => void }) {
  return (
    <EmptyState
      className="gallery-empty"
      icon="search"
      headingLevel={2}
      title="No matches this time."
      description={`Try another search, or browse everything in ${section}.`}
      action={
        <Button variant="secondary" onClick={onReset}>
          Show all {section.toLowerCase()}
        </Button>
      }
    />
  )
}

/** A section page (Foundations, Components or Patterns): its groups, in sidebar order. */
export function Gallery({ location }: { location: GalleryLocationState }) {
  const { category, query, item: isolatedItem, navigate } = location
  const section = sections[category]
  const searchRef = useRef<HTMLInputElement>(null)
  const search = query.trim().toLowerCase()
  const matches = (ids: string[]) => ids.filter(id => !isolatedItem || id === isolatedItem)
  const groups = section.groups.map(group => ({
    ...group,
    matches: groupItems({ ...group, items: matches(group.items) }).filter(item =>
      [item.name, group.label, item.description, item.detail, ...item.keywords].join(' ').toLowerCase().includes(search)),
  }))
  const count = groups.reduce((total, group) => total + group.matches.length, 0)
  const clearSearch = () => {
    navigate({ query: '', item: undefined })
    searchRef.current?.focus()
  }
  // A group link (/components#inputs-title) lands on its group once the section renders.
  useEffect(() => {
    let id: string
    try { id = decodeURIComponent(window.location.hash.slice(1)) } catch { return }
    const frame = id ? requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: 'start' })) : 0
    return () => cancelAnimationFrame(frame)
  }, [category])
  const isolated = isolatedItem ? galleryItems.find(item => item.id === isolatedItem) : undefined

  return (
    <>
      {isolated && <Button variant="ghost" onPress={() => navigate({ item: undefined })}>
        <Icon name="arrow-left" /> Back to {section.label}
      </Button>}
      <header className="gallery-header">
        <div><h1>{isolated?.name ?? section.label}</h1>
          <p>{isolated ? 'Try the example, explore its source, and make it your own.' : section.description}</p></div>
      </header>
      {!isolated && <div className="gallery-toolbar">
        <SearchField
          ref={searchRef}
          className="gallery-search"
          label={`Search ${section.label.toLowerCase()}`}
          placeholder={`Search ${section.label.toLowerCase()}`}
          value={query}
          onChange={query => navigate({ query, item: undefined }, true)}
        />
      </div>}
      <p className="bbb-visually-hidden" role="status">
        {count} {count === 1 ? 'item' : 'items'} shown
        {search ? ` for “${query.trim()}”` : ''}.
      </p>
      {isolated ? <div className="gallery-grid"><GalleryCard item={isolated} /></div> : count ? groups.map(group => (
        <GallerySection key={group.id} id={group.id} title={group.label} description={group.description} icon={group.icon} items={group.matches} />
      )) : <GalleryEmptyState section={section.label} onReset={clearSearch} />}
      <footer className="gallery-footer">
        <span>BBB — care in every detail.</span>
        <span>Built with the same pieces you see here.</span>
      </footer>
    </>
  )
}
