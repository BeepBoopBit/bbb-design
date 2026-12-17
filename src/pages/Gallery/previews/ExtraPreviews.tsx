import { useState } from 'react'
import { BrandLogo } from '../../../components/BrandLogo/BrandLogo'
import { FilterGroup } from '../../../components/FilterGroup/FilterGroup'
import { DocumentWorkspace } from '../../../components/DocumentWorkspace/DocumentWorkspace'
import { SidebarNavigation } from '../../../components/SidebarNavigation/SidebarNavigation'
import { ListRow } from '../../../components/ListRow/ListRow'
import { AccountMenu } from '../../../components/AccountMenu/AccountMenu'
import { createBrand } from '../../../foundations/brands'
import './Previews.css'

export function BrandLogoPreview() {
  const custom = createBrand({ id: 'acme', name: 'Acme', logo: { type: 'wordmark', text: 'acme', suffix: '.', label: 'Acme' } })
  return (
    <div className="preview-stack">
      <div className="preview-row" style={{ fontSize: '2rem' }}>
        <BrandLogo />
      </div>
      <div className="preview-row" style={{ fontSize: '1.25rem' }}>
        <BrandLogo brand={custom} />
      </div>
      <p className="preview-note">The wordmark follows the current brand; the dot uses the accent.</p>
    </div>
  )
}

export function FilterGroupPreview() {
  const [value, setValue] = useState<'all' | 'open' | 'done'>('open')
  return (
    <div className="preview-stack">
      <FilterGroup
        label="Task status"
        value={value}
        onChange={setValue}
        options={[
          { value: 'all', label: 'All', count: 24 },
          { value: 'open', label: 'Open', count: 9 },
          { value: 'done', label: 'Done', count: 15 },
        ]}
      />
      <p className="preview-note" role="status">Showing {value} tasks.</p>
    </div>
  )
}

const docs = [
  { id: 'plan', title: 'Q1 planning notes', body: 'Start with the outcome, then the three bets that get us there.\n\nKeep the list short enough to remember.' },
  { id: 'launch', title: 'Website relaunch brief', body: 'A calmer homepage with one clear next step.\n\nShip before the January campaign.' },
  { id: 'retro', title: 'Retro: December', body: 'What went well, what we would change, and what we will try next.' },
]

export function DocumentWorkspacePreview() {
  const [selected, setSelected] = useState('plan')
  const [view, setView] = useState('all')
  const doc = docs.find((d) => d.id === selected)!
  return (
    <div className="document-preview">
      <DocumentWorkspace
        label="Document workspace example"
        contentLabel="Open document"
        navigationLabel="Document library"
        openNavigationLabel="Open document library"
        navigation={({ compact, onNavigate, expandNavigation }) => (
          <>
            <SidebarNavigation
              label="Document views"
              compact={compact}
              currentId={view}
              groups={[{ id: 'views', items: [
                { id: 'all', label: 'All documents', icon: 'file-text', href: '#all' },
                { id: 'favorites', label: 'Favorites', icon: 'sparkles', href: '#fav' },
              ] }]}
              onNavigate={(id) => { setView(id); expandNavigation() }}
            />
            <ul hidden={compact} className="document-preview__list" aria-label="Documents">
              {docs.map((d) => (
                <li key={d.id}>
                  <ListRow label={d.title} description={d.id === selected ? 'Open' : undefined}
                    className={d.id === selected ? 'document-preview__selected' : ''}
                    onAction={() => { setSelected(d.id); onNavigate() }} />
                </li>
              ))}
            </ul>
          </>
        )}
        account={<AccountMenu name="Alex Rivera" email="alex@example.com" actions={[{ id: 'settings', label: 'Settings' }, { id: 'out', label: 'Sign out', danger: true }]} />}
        footer={<p className="document-preview__status" role="status">{docs.length} documents</p>}
      >
        <article className="document-preview__doc">
          <p className="preview-note">Library / Documents</p>
          <h4>{doc.title}</h4>
          <p>{doc.body}</p>
        </article>
      </DocumentWorkspace>
    </div>
  )
}
