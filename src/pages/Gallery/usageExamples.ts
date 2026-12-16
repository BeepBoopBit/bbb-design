/** Small adoption examples; full working Gallery source is available alongside them. */
export const usageExamples: Record<string, string> = {
  MakerLandingPattern: `import { MakerLandingPage } from './bbb/patterns/MakerLandingPattern'

// Use inside your app's main landmark. The page owns its BBB brand boundary.
<MakerLandingPage intensity="subtle" />`,
  ArtistPortfolioPattern: `import { ArtistPortfolioPage } from './bbb/patterns/ArtistPortfolioPattern'

// Replace the fictional identity, original SVG fixtures, and inquiry connection.
<ArtistPortfolioPage />`,
  EntranceSequencePattern: `import { Entrance } from './bbb/patterns/LandingMotion'

<Entrance><h2>The main idea</h2></Entrance>
<Entrance order={1}><p>A representative artifact supports it.</p></Entrance>`,
  ProjectSelectionPattern: `import { ProjectSelection } from './bbb/patterns/ProjectSelectionPattern'

<ProjectSelection /> // Adapt the supplied project data and artwork.`,
  ImageRevealPattern: `import { ImageReveal } from './bbb/patterns/ImageRevealPattern'

<ImageReveal /> // Replace both views and their explanatory captions together.`,
  ScrollStoryPattern: `import { ScrollStory } from './bbb/patterns/ScrollStoryPattern'

<ScrollStory /> // All chapters remain readable without observation or animation.`,
  HoverCardPreview: `import { HoverCard } from './bbb/components/HoverCard/HoverCard'

<HoverCard title="About the team" trigger={<a href="/team">Meet our team</a>}>
  <p>The people behind your next project.</p>
  <a href="/team">Visit the team page</a>
</HoverCard>`,
  NavigationMenuPreview: `import { NavigationMenu } from './bbb/components/NavigationMenu/NavigationMenu'

<NavigationMenu label="Main navigation" currentId="home" items={[
  { id: 'home', label: 'Home', href: '/' },
  { id: 'resources', label: 'Resources', groups: [
    { label: 'Learn', links: [
      { id: 'guide', label: 'Guide', href: '/guide', description: 'Start your first project.' },
      { id: 'examples', label: 'Examples', href: '/examples', description: 'Find a useful starting point.' },
    ] },
  ] },
]} />`,
  SeparatorPreview: `import { Separator } from './bbb/components/Separator/Separator'

<Separator />

<div style={{ display: 'flex', gap: '1rem' }}>
  <span>Details</span>
  <Separator orientation="vertical" decorative />
  <span>Activity</span>
</div>`,
  NativeSelectPreview: `import { NativeSelect } from './bbb/components/NativeSelect/NativeSelect'

<NativeSelect label="Region" name="region" defaultValue="manila" required>
  <optgroup label="Asia Pacific">
    <option value="manila">Manila</option>
    <option value="singapore">Singapore</option>
  </optgroup>
  <optgroup label="Europe">
    <option value="amsterdam">Amsterdam</option>
  </optgroup>
</NativeSelect>`,
  CalendarPreview: `import { CalendarDate } from '@internationalized/date'
import { Calendar } from './bbb/components/Calendar/Calendar'

<Calendar aria-label="Choose a day"
  defaultValue={new CalendarDate(2026, 9, 22)}
  onChange={date => console.log(date.toString())} />`,
  TablePreview: `import { useState } from 'react'
import { Table } from './bbb/components/Table/Table'
import type { TableSort } from './bbb/components/Table/Table'

const people = [{ id: 'alex', name: 'Alex Morgan' }, { id: 'jamie', name: 'Jamie Chen' }]

export function PeopleTable() {
  const [sort, setSort] = useState<TableSort>({ column: 'name', direction: 'ascending' })
  const [selectedIds, onChange] = useState(new Set<string>())
  const rows = [...people].sort((a, b) => a.name.localeCompare(b.name)
    * (sort.direction === 'ascending' ? 1 : -1))
  return <Table label="Team members" rows={rows}
    getRowId={row => row.id} getRowLabel={row => row.name}
    columns={[{ id: 'name', label: 'Name', rowHeader: true, sortable: true, renderCell: row => row.name }]}
    sort={sort} onSortChange={setSort}
    selection={{ selectedIds, onChange }} />
}`,
  FileUploadPreview: `import { useState } from 'react'
import { FileUpload } from './bbb/components/FileUpload/FileUpload'
import type { UploadFile } from './bbb/components/FileUpload/FileUpload'

export function Attachments() {
  const [files, setFiles] = useState<UploadFile[]>([])
  return <FileUpload label="Attachments" files={files}
    accept="image/*,.pdf" maxSize={5_000_000}
    hint="Images or PDFs, up to 5 MB each."
    onAdd={incoming => setFiles(previous => [...previous, ...incoming.map(file => ({
      id: crypto.randomUUID(), file, status: 'ready' as const,
    }))])}
    onRemove={id => setFiles(previous => previous.filter(file => file.id !== id))} />
  // Send files with your app's upload service and update each item's status and progress.
}`,
  ButtonGroupPreview: `import { ButtonGroup, Button } from './bbb/components/ButtonGroup/ButtonGroup'

<ButtonGroup label="History actions">
  <Button variant="secondary" onPress={() => console.log('Undo')}>Undo</Button>
  <Button variant="secondary" disabled>Redo</Button>
</ButtonGroup>`,
  TogglePreview: `import { Toggle } from './bbb/components/Toggle/Toggle'

<Toggle defaultSelected onChange={selected => console.log(selected)}>
  Save for later
</Toggle>`,
  ToggleGroupPreview: `import { ToggleGroup, Toggle } from './bbb/components/ToggleGroup/ToggleGroup'

<ToggleGroup label="Text formatting" selectionMode="multiple" defaultSelectedKeys={['bold']}>
  <Toggle id="bold">Bold</Toggle>
  <Toggle id="italic">Italic</Toggle>
  <Toggle id="underline">Underline</Toggle>
</ToggleGroup>`,
  InputGroupPreview: `import { InputGroup } from './bbb/components/InputGroup/InputGroup'

<InputGroup label="Website" name="website" defaultValue="studio"
  startAddon={<span>https://</span>} endAddon={<span>.bbb.app</span>}
  hint="Choose a short, memorable address." />

<InputGroup multiline label="Team update" rows={3} maxLength={240}
  footer={<span>Up to 240 characters</span>} />`,
  CollapsiblePreview: `import { Collapsible } from './bbb/components/Collapsible/Collapsible'

<Collapsible label="Advanced options">
  <p>Additional settings go here.</p>
</Collapsible>`,
  DrawerPreview: `import { Drawer } from './bbb/components/Drawer/Drawer'
import { Button } from './bbb/components/Button/Button'

<Drawer title="Quick actions" trigger={<Button>Open actions</Button>}
  footer={close => <Button onPress={close}>Done</Button>}>
  <p>Keep a focused task close at hand.</p>
</Drawer>`,
  ButtonPreview: `import { Button } from './bbb/components/Button/Button'

<Button onPress={() => console.log('Saved')}>Save changes</Button>
<Button variant="secondary">Cancel</Button>
<Button loading>Saving…</Button>`,
  TextFieldPreview: `import { TextField } from './bbb/components/TextField/TextField'

<TextField label="Project name" name="project" hint="A name your team will recognize." />
<TextField variant="outlined" label="Project name" error="Enter a project name." />`,
  SelectPreview: `import { Select } from './bbb/components/Select/Select'

<Select label="Priority" defaultValue="normal" options={[
  { id: 'normal', label: 'Normal' },
  { id: 'high', label: 'High' },
]} />`,
  DialogPreview: `import { Button } from './bbb/components/Button/Button'
import { Dialog } from './bbb/components/Dialog/Dialog'

<Dialog title="Project details" trigger={<Button>Open details</Button>}>
  <p>Project information goes here.</p>
</Dialog>`,
  FieldVariantsPreview: `import { TextField } from './bbb/components/TextField/TextField'
import { Select } from './bbb/components/Select/Select'
import { Combobox } from './bbb/components/Combobox/Combobox'
import { Textarea } from './bbb/components/Textarea/Textarea'

// filled: inset labels; outlined: everyday forms;
// subtle: supporting controls; plain: toolbars and inline editing.
<TextField variant="outlined" label="Project name" placeholder="A new idea" />
<Select variant="subtle" label="Priority" defaultValue="normal"
  options={[{ id: 'normal', label: 'Normal' }, { id: 'high', label: 'High' }]} />
<Combobox variant="outlined" label="Assignee"
  options={[{ id: 'alex', label: 'Alex Morgan' }]} />
<Textarea variant="outlined" label="Notes" />`,
  SearchFieldPreview: `import { useState } from 'react'
import { SearchField } from './bbb/components/SearchField/SearchField'

export function LibrarySearch() {
  const [query, setQuery] = useState('')
  return <SearchField label="Search documents" placeholder="Search documents"
    value={query} onChange={setQuery} />
}

// For a busy surface, use variant="outlined".
// For an embedded toolbar filter, use variant="plain".`,
  ThemeSwitcherPreview: `import { useState } from 'react'
import { ThemeProvider } from './bbb/components/ThemeProvider/ThemeProvider'
import { ThemeSwitcher } from './bbb/components/ThemeSwitcher/ThemeSwitcher'
import type { ThemeMode } from './bbb/components/ThemeProvider/theme'

export function Appearance() {
  const [mode, setMode] = useState<ThemeMode>('system')
  return <ThemeProvider mode={mode}>
    <ThemeSwitcher value={mode} onChange={setMode} />
  </ThemeProvider>
}`,
  AppearanceSettingsPreview: `import { AppearanceSettings } from './bbb/components/AppearanceSettings/AppearanceSettings'

<AppearanceSettings
  mode={mode} onModeChange={setMode}
  density={density} onDensityChange={setDensity}
/>`,
  AccountMenuPreview: `import { AccountMenu } from './bbb/components/AccountMenu/AccountMenu'

<AccountMenu name={user.name} email={user.email}
  actions={[
    { id: 'profile', label: 'Profile settings' },
    { id: 'signout', label: 'Sign out' },
  ]}
  onAction={handleAccountAction}
/>`,
  WorkspaceSwitcherPreview: `import { WorkspaceSwitcher } from './bbb/components/WorkspaceSwitcher/WorkspaceSwitcher'

<WorkspaceSwitcher
  workspaces={[{ id: 'personal', label: 'Personal' }, { id: 'team', label: 'Team' }]}
  value={workspaceId}
  onChange={setWorkspaceId}
/>`,
  CopyButtonPreview: `import { CopyButton } from './bbb/components/CopyButton/CopyButton'

<CopyButton text={invitationUrl} label="Copy invitation" />`,
  CodeBlockPreview: `import { CodeBlock } from './bbb/components/CodeBlock/CodeBlock'

<CodeBlock language="tsx" code={'<Button>Save changes</Button>'} />`,
  KeyboardShortcutPreview: `import { KeyboardShortcut } from './bbb/components/KeyboardShortcut/KeyboardShortcut'

<KeyboardShortcut keys={['⌘', 'K']} label="Command K" />`,
  LoadingIndicatorPreview: `import { LoadingIndicator } from './bbb/components/LoadingIndicator/LoadingIndicator'

<LoadingIndicator label="Saving changes…" />`,
  StatusIndicatorPreview: `import { StatusIndicator } from './bbb/components/StatusIndicator/StatusIndicator'

<StatusIndicator label="Online" tone="success" live />`,
  BannerPreview: `import { Banner } from './bbb/components/Banner/Banner'
import { Button } from './bbb/components/Button/Button'

<Banner title="You’re working offline" tone="warning"
  actions={<Button onPress={reconnect}>Reconnect</Button>}
  onDismiss={dismissNotice}>
  Your changes stay on this device until you reconnect.
</Banner>`,
  BulkActionBarPreview: `import { BulkActionBar } from './bbb/components/BulkActionBar/BulkActionBar'
import { Button } from './bbb/components/Button/Button'

<BulkActionBar count={selected.length} scope="This collection"
  onClear={() => setSelected([])}>
  <Button disabled={!selected.length} onPress={archiveSelected}>Archive</Button>
</BulkActionBar>`,
  NotificationCenterPreview: `import { NotificationCenter } from './bbb/components/NotificationCenter/NotificationCenter'

<NotificationCenter items={notifications}
  onRead={markRead} onReadAll={markAllRead}
  onOpenItem={openNotification}
  loading={loading} error={error} onRetry={reload}
/>`,
  SplitPanePreview: `import { SplitPane } from './bbb/components/SplitPane/SplitPane'

<SplitPane label="Resize library" primary={<DocumentList />}>
  <DocumentEditor />
</SplitPane>`,
  TreeViewPreview: `import { TreeView } from './bbb/components/TreeView/TreeView'

<TreeView label="Documents"
  items={[{ id: 'folder', label: 'Projects', children: [{ id: 'draft', label: 'Draft' }] }]}
  selectedId={selectedId} onSelectionChange={setSelectedId}
  defaultExpandedIds={['folder']}
/>`,
  ContextMenuPreview: `import { ContextMenu } from './bbb/components/ContextMenu/ContextMenu'
import { Button } from './bbb/components/Button/Button'

<ContextMenu label="File actions"
  items={[{ id: 'open', label: 'Open' }, { id: 'copy', label: 'Duplicate' }]}
  onAction={handleFileAction}>
  <Button variant="ghost" onPress={openFile}>Brand direction</Button>
</ContextMenu>`,
  MediaPreviewExample: `import { MediaPreview } from './bbb/components/MediaPreview/MediaPreview'

<MediaPreview src="/images/study.jpg"
  alt="Ember and teal shapes" caption="A study in balance." />`,
  CommandMenuPreview: `import { CommandPalette } from './bbb/components/CommandPalette/CommandPalette'
import { Button } from './bbb/components/Button/Button'

<CommandPalette title="Workspace commands"
  trigger={<Button>Find a command</Button>}
  items={[
    { id: 'home', label: 'Home', group: 'Navigate', href: '/' },
    { id: 'new', label: 'New document', group: 'Actions', shortcut: ['⌘', 'N'] },
  ]}
  onAction={handleCommand}
/>`,
}
