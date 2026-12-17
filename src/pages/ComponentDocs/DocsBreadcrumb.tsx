import { Icon } from '../../components/Icon/Icon'
import { groupOf } from '../Gallery/sections'
import { sectionPath } from '../Gallery/useGalleryLocation'

/** Components › its group › the page, matching the sidebar's structure. */
export function DocsBreadcrumb({ id, name }: { id: string; name: string }) {
  const group = groupOf(id)
  return <nav className="component-docs__breadcrumb" aria-label="Breadcrumb">
    <a href={sectionPath('components')}>Components</a><Icon name="chevron-right" />
    {group && <><a href={`${sectionPath('components')}#${group.id}-title`}>{group.label}</a><Icon name="chevron-right" /></>}
    <span aria-current="page">{name}</span>
  </nav>
}
