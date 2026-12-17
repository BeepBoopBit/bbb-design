/**
 * A complete, working mini product built only from BBB components:
 * AppShell, WorkspaceSwitcher, CommandPalette, SidebarNavigation, NotificationCenter,
 * AccountMenu, ThemeSwitcher, PageHeader, TaskRow, Tabs, Table, SplitPane,
 * SettingsSection, AppearanceSettings, Dialog, ConfirmationDialog and Toasts.
 * It has its own ThemeProvider, so its mode switches independently of the page. Its brand
 * follows the site's theme (including one made in the theme studio) until another is chosen.
 */
import { useMemo, useState } from 'react'
import { ThemeProvider } from '../../../components/ThemeProvider/ThemeProvider'
import type { Density, ThemeMode } from '../../../components/ThemeProvider/ThemeProvider'
import { AppShell } from '../../../components/AppShell/AppShell'
import { WorkspaceSwitcher } from '../../../components/WorkspaceSwitcher/WorkspaceSwitcher'
import { CommandPalette } from '../../../components/CommandPalette/CommandPalette'
import { SidebarNavigation } from '../../../components/SidebarNavigation/SidebarNavigation'
import { NotificationCenter } from '../../../components/NotificationCenter/NotificationCenter'
import type { NotificationItem } from '../../../components/NotificationCenter/NotificationCenter'
import { AccountMenu } from '../../../components/AccountMenu/AccountMenu'
import { ThemeSwitcher } from '../../../components/ThemeSwitcher/ThemeSwitcher'
import { Breadcrumbs } from '../../../components/Breadcrumbs/Breadcrumbs'
import { PageHeader } from '../../../components/PageHeader/PageHeader'
import { TaskRow, TaskRowMeta } from '../../../components/TaskRow/TaskRow'
import { Tabs } from '../../../components/Tabs/Tabs'
import { Table } from '../../../components/Table/Table'
import { SplitPane } from '../../../components/SplitPane/SplitPane'
import { ListRow } from '../../../components/ListRow/ListRow'
import { SettingsSection } from '../../../components/SettingsSection/SettingsSection'
import { AppearanceSettings } from '../../../components/AppearanceSettings/AppearanceSettings'
import { SegmentedControl } from '../../../components/SegmentedControl/SegmentedControl'
import { Switch } from '../../../components/Switch/Switch'
import { Dialog, ConfirmationDialog } from '../../../components/Dialog/Dialog'
import { TextField } from '../../../components/TextField/TextField'
import { Textarea } from '../../../components/Textarea/Textarea'
import { Select } from '../../../components/Select/Select'
import { Checkbox } from '../../../components/Checkbox/Checkbox'
import { Button } from '../../../components/Button/Button'
import { Badge } from '../../../components/Badge/Badge'
import { Avatar } from '../../../components/Avatar/Avatar'
import { AvatarGroup } from '../../../components/AvatarGroup/AvatarGroup'
import { EmptyState } from '../../../components/EmptyState/EmptyState'
import { Icon } from '../../../components/Icon/Icon'
import { ToastRegion } from '../../../components/Toast/ToastRegion'
import { createToastQueue } from '../../../components/Toast/toastQueue'
import './ProductDemo.css'

type View = 'inbox' | 'today' | 'web' | 'q1' | 'notes' | 'settings'
type Priority = 1 | 2 | 3 | 4
type Task = {
  id: string; title: string; p: Priority; project: 'web' | 'q1' | 'none'; status: 'todo' | 'progress' | 'done'
  time?: string; notes?: string; checklist: { id: string; label: string; done: boolean }[]; who?: string; today: boolean
}

const projectMeta = {
  web: { name: 'Website relaunch', color: 'oklch(0.6 0.17 295)' },
  q1: { name: 'Q1 planning', color: 'oklch(0.62 0.14 230)' },
  none: { name: 'Inbox', color: 'var(--bbb-color-border-strong)' },
}

const seed: Task[] = [
  { id: 't1', title: 'Finalize homepage hero copy', p: 1, project: 'web', status: 'progress', time: '10:00', who: 'Alex Rivera', today: true,
    notes: 'Keep it under 12 words. Test two variants with the team before lunch.',
    checklist: [{ id: 'c1', label: 'Draft three headlines', done: true }, { id: 'c2', label: 'Get feedback from Maya', done: true }, { id: 'c3', label: 'Pick final + subhead', done: false }] },
  { id: 't2', title: 'Review pull request: pricing page', p: 2, project: 'web', status: 'todo', time: '14:00', who: 'Jonas Berg', today: true, checklist: [] },
  { id: 't3', title: 'Draft Q1 OKRs outline', p: 2, project: 'q1', status: 'todo', who: 'Maya Chen', today: true, checklist: [{ id: 'c4', label: 'Company goals', done: false }, { id: 'c5', label: 'Team goals', done: false }] },
  { id: 't4', title: 'Weekly 1:1 with Maya', p: 3, project: 'q1', status: 'todo', time: '16:30', today: true, checklist: [] },
  { id: 't5', title: 'Look into standing desk options', p: 4, project: 'none', status: 'todo', today: false, checklist: [], notes: 'Budget around $600.' },
  { id: 't6', title: 'Call the dentist to reschedule', p: 4, project: 'none', status: 'todo', today: false, checklist: [] },
  { id: 't7', title: 'QA on mobile breakpoints', p: 3, project: 'web', status: 'todo', who: 'Maya Chen', today: false, checklist: [] },
  { id: 't8', title: 'Set up analytics dashboards', p: 3, project: 'web', status: 'done', who: 'Jonas Berg', today: false, checklist: [] },
]

const seedNotes = [
  { id: 'n1', title: 'Launch checklist', body: 'Copy final\nImages exported\nAnalytics in place\nAnnouncement email scheduled' },
  { id: 'n2', title: 'Retro: December', body: 'Went well: shipping the new nav.\nChange: fewer meetings on Thursdays.\nTry: async design reviews.' },
  { id: 'n3', title: 'Ideas', body: 'Calendar view for tasks.\nKeyboard-first quick add.\nA weekly review ritual.' },
]

const seedNotifications: NotificationItem[] = [
  { id: 'a', title: 'Maya commented on Finalize homepage hero copy', description: '“Option B reads better on mobile.”', time: '2m', unread: true },
  { id: 'b', title: 'Jonas assigned you Review pull request', time: '1h', unread: true },
  { id: 'c', title: 'Q1 planning is due in 3 days', time: 'Yesterday' },
]

const statusLabel = { todo: 'To do', progress: 'In progress', done: 'Done' } as const

export function ProductDemoPreview() {
  const [mode, setMode] = useState<ThemeMode>('light')
  const [density, setDensity] = useState<Density>('comfortable')
  const [brand, setBrand] = useState<'site' | 'default' | 'soft'>('site')
  const [workspace, setWorkspace] = useState('acme')
  const [view, setView] = useState<View>('today')
  const [tasks, setTasks] = useState(seed)
  const [selected, setSelected] = useState<string | null>(null)
  const [notes, setNotes] = useState(seedNotes)
  const [noteId, setNoteId] = useState('n1')
  const [notifications, setNotifications] = useState(seedNotifications)
  const [queue] = useState(createToastQueue)
  const [draft, setDraft] = useState({ title: '', project: 'web', p: '4' })

  const task = tasks.find((t) => t.id === selected)
  const update = (id: string, patch: Partial<Task>) => setTasks((ts) => ts.map((t) => (t.id === id ? { ...t, ...patch } : t)))
  const go = (v: View) => { setView(v); setSelected(null) }

  const complete = (t: Task, done: boolean) => {
    update(t.id, { status: done ? 'done' : 'todo' })
    if (done) queue.add({ title: 'Task completed', description: t.title, action: { label: 'Undo', onPress: () => update(t.id, { status: 'todo' }) } }, { timeout: 5000 })
  }
  const addTask = () => {
    if (!draft.title.trim()) return
    const t: Task = { id: crypto.randomUUID(), title: draft.title.trim(), p: Number(draft.p) as Priority, project: draft.project as Task['project'], status: 'todo', today: view === 'today', checklist: [] }
    setTasks((ts) => [t, ...ts])
    setDraft({ title: '', project: 'web', p: '4' })
    queue.add({ title: 'Task added', description: t.title }, { timeout: 4000 })
  }

  const visible = useMemo(() => tasks.filter((t) => (view === 'today' ? t.today : view === 'inbox' ? t.project === 'none' : t.project === view)), [tasks, view])
  const open = visible.filter((t) => t.status !== 'done')
  const done = visible.filter((t) => t.status === 'done')
  const unread = notifications.filter((n) => n.unread).length
  const viewName = view === 'today' ? 'Today' : view === 'inbox' ? 'Inbox' : view === 'notes' ? 'Notes' : view === 'settings' ? 'Settings' : projectMeta[view].name

  const row = (t: Task) => (
    <TaskRow key={t.id} title={t.title} color={`var(--bbb-color-priority-${t.p})`} completed={t.status === 'done'}
      onCompletedChange={(d) => complete(t, d)} onOpen={() => setSelected(t.id)} selected={selected === t.id}
      description={t.notes}
      meta={t.status === 'done' ? undefined : <>
        {t.time && <TaskRowMeta icon="clock">{t.time}</TaskRowMeta>}
        {t.checklist.length > 0 && <TaskRowMeta icon="list-checks">{t.checklist.filter((c) => c.done).length}/{t.checklist.length}</TaskRowMeta>}
        {t.status === 'progress' && <TaskRowMeta tone="accent" icon="circle-check">In progress</TaskRowMeta>}
      </>}
      trailing={<>
        {t.who && <Avatar name={t.who} size="sm" />}
        {t.project !== 'none' && view !== t.project && <TaskRowMeta dot color={projectMeta[t.project].color}>{projectMeta[t.project].name}</TaskRowMeta>}
      </>} />
  )

  const newTaskDialog = (
    <Dialog title="New task" trigger={<Button><Icon name="plus" />New task</Button>}
      footer={(close) => <><Button variant="secondary" onPress={close}>Cancel</Button><Button onPress={() => { addTask(); close() }}>Add task</Button></>}>
      <div className="pd-form">
        <TextField label="Task name" placeholder="e.g. Book Lisbon flights" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} autoFocus />
        <div className="pd-form__row">
          <Select label="Project" value={draft.project} onChange={(v) => setDraft({ ...draft, project: v })} options={[{ id: 'web', label: 'Website relaunch' }, { id: 'q1', label: 'Q1 planning' }, { id: 'none', label: 'Inbox' }]} />
          <Select label="Priority" value={draft.p} onChange={(v) => setDraft({ ...draft, p: v })} options={[{ id: '1', label: 'Priority 1' }, { id: '2', label: 'Priority 2' }, { id: '3', label: 'Priority 3' }, { id: '4', label: 'Priority 4' }]} />
        </div>
      </div>
    </Dialog>
  )

  /* ------------------------------------------------------------------ views */
  let content: React.ReactNode
  if (view === 'today' || view === 'inbox') {
    content = <>
      <PageHeader headingLevel={4} eyebrow={view === 'today' ? 'Thursday, December 17' : 'Capture first, sort later'} title={viewName}
        description={`${open.length} open · ${done.length} done`} actions={newTaskDialog} />
      {open.length ? <div className="pd-list">{open.map(row)}</div>
        : <EmptyState icon="circle-check" title="All clear" description="Nothing left here. Enjoy the calm." />}
      {done.length > 0 && <><p className="pd-subhead">Completed</p><div className="pd-list">{done.map(row)}</div></>}
    </>
  } else if (view === 'web' || view === 'q1') {
    const p = projectMeta[view]
    content = <>
      <PageHeader headingLevel={4} eyebrow="Projects" title={p.name}
        description={view === 'web' ? 'Ship the new marketing site before the January campaign.' : 'Goals and budget for the first quarter.'}
        actions={<><AvatarGroup label="Members" size="sm" members={[{ id: 'a', name: 'Alex Rivera' }, { id: 'm', name: 'Maya Chen' }, { id: 'j', name: 'Jonas Berg' }]} /><Button variant="secondary">Share</Button>{newTaskDialog}</>} />
      <Tabs label="Project sections" items={[
        { id: 'list', label: 'Tasks', count: open.length, content: <div className="pd-list">{visible.map(row)}</div> },
        { id: 'table', label: 'Table', content: (
          <Table label={`${p.name} tasks`} rows={visible} getRowId={(r) => r.id} getRowLabel={(r) => r.title} columns={[
            { id: 'title', label: 'Task', rowHeader: true, renderCell: (r) => <button className="pd-link" onClick={() => setSelected(r.id)}>{r.title}</button> },
            { id: 'status', label: 'Status', renderCell: (r) => <Badge dot tone={r.status === 'done' ? 'success' : r.status === 'progress' ? 'accent' : 'neutral'}>{statusLabel[r.status]}</Badge> },
            { id: 'who', label: 'Assignee', renderCell: (r) => r.who ? <span className="pd-person"><Avatar name={r.who} size="sm" />{r.who}</span> : <span className="pd-muted">Unassigned</span> },
            { id: 'p', label: 'Priority', align: 'end', renderCell: (r) => `P${r.p}` },
          ]} />
        ) },
        { id: 'activity', label: 'History', content: (
          <ul className="pd-activity">{seedNotifications.map((n) => <li key={n.id}><ListRow label={n.title} description={n.time} leading={<Avatar name={n.title.split(' ')[0]} size="sm" />} onAction={() => {}} /></li>)}</ul>
        ) },
      ]} />
    </>
  } else if (view === 'notes') {
    const note = notes.find((n) => n.id === noteId)!
    content = (
      <div className="pd-notes">
        <SplitPane label="Resize notes list" primary={
          <div className="pd-notes__list">
            <p className="pd-subhead">Notes</p>
            <ul>{notes.map((n) => <li key={n.id}><ListRow label={n.title} description={n.body.split('\n')[0]} className={n.id === noteId ? 'pd-selected' : ''} onAction={() => setNoteId(n.id)} /></li>)}</ul>
          </div>}>
          <div className="pd-note">
            <TextField variant="plain" label="Note title" hideLabel value={note.title} className="pd-note__title"
              onChange={(e) => setNotes((ns) => ns.map((n) => (n.id === note.id ? { ...n, title: e.target.value } : n)))} />
            <Textarea variant="plain" label="Note" hideLabel rows={8} value={note.body}
              onChange={(e) => setNotes((ns) => ns.map((n) => (n.id === note.id ? { ...n, body: e.target.value } : n)))} />
          </div>
        </SplitPane>
      </div>
    )
  } else {
    content = <>
      <PageHeader headingLevel={4} eyebrow="Acme workspace" title="Settings" description="Your profile, appearance and notifications." />
      <div className="pd-settings">
        <SettingsSection title="Profile" description="How teammates see you." headingLevel={4}>
          <div className="pd-form__row">
            <TextField label="Full name" defaultValue="Alex Rivera" />
            <TextField label="Email" defaultValue="alex@acme.com" readOnly hint="Managed by your admin." />
          </div>
        </SettingsSection>
        <SettingsSection title="Appearance" description="Changes apply to this app instantly." headingLevel={4}>
          <AppearanceSettings mode={mode} onModeChange={setMode} density={density} onDensityChange={setDensity} />
          <div className="pd-setting-row">
            <div><p className="pd-setting-row__title">Brand</p><p className="pd-muted">Swap the whole identity with one preset.</p></div>
            <SegmentedControl label="Brand" value={brand} onChange={(v) => setBrand(v as typeof brand)} options={[{ value: 'site', label: 'Site theme' }, { value: 'default', label: 'Standard' }, { value: 'soft', label: 'Soft' }]} />
          </div>
        </SettingsSection>
        <SettingsSection title="Notifications" headingLevel={4}>
          <Switch label="Comments and mentions" description="When someone replies or mentions you." defaultChecked />
          <Switch label="Daily summary" description="A short email each morning with today's tasks." />
        </SettingsSection>
        <SettingsSection title="Danger zone" description="This can't be undone." headingLevel={4}>
          <ConfirmationDialog title="Delete this workspace?" description="All projects, tasks and notes in Acme will be removed for everyone."
            confirmLabel="Delete workspace" danger trigger={<Button variant="danger"><Icon name="trash-2" />Delete workspace</Button>}
            onConfirm={() => queue.add({ title: 'Nothing was deleted', description: 'This is a demo workspace.' }, { timeout: 4000 })} />
        </SettingsSection>
      </div>
    </>
  }

  /* -------------------------------------------------------------- inspector */
  const inspector = task && (
    <div className="pd-inspector">
      <div className="pd-inspector__bar">
        <span className="pd-muted"><span className="pd-dot" style={{ background: projectMeta[task.project].color }} />{projectMeta[task.project].name}</span>
        <Button variant="ghost" size="sm" iconOnly aria-label="Close task" onPress={() => setSelected(null)}><Icon name="x" /></Button>
      </div>
      <div className="pd-inspector__head">
        <Checkbox label="Complete task" hideLabel color={`var(--bbb-color-priority-${task.p})`} isSelected={task.status === 'done'} onChange={(d) => complete(task, d)} />
        <TextField variant="plain" label="Task title" hideLabel value={task.title} className="pd-inspector__title" onChange={(e) => update(task.id, { title: e.target.value })} />
      </div>
      <dl className="pd-props">
        <dt>Status</dt><dd><Select label="Status" hideLabel variant="plain" value={task.status} onChange={(v) => update(task.id, { status: v as Task['status'] })} options={[{ id: 'todo', label: 'To do' }, { id: 'progress', label: 'In progress' }, { id: 'done', label: 'Done' }]} /></dd>
        <dt>Priority</dt><dd><Select label="Priority" hideLabel variant="plain" value={String(task.p)} onChange={(v) => update(task.id, { p: Number(v) as Priority })} options={[1, 2, 3, 4].map((n) => ({ id: String(n), label: `Priority ${n}` }))} /></dd>
        <dt>Assignee</dt><dd className="pd-props__static">{task.who ? <><Avatar name={task.who} size="sm" />{task.who}</> : <span className="pd-muted">Unassigned</span>}</dd>
        <dt>Time</dt><dd className="pd-props__static">{task.time ?? <span className="pd-muted">No time</span>}</dd>
      </dl>
      <Textarea variant="plain" label="Notes" hideLabel rows={3} placeholder="Add notes…" value={task.notes ?? ''} onChange={(e) => update(task.id, { notes: e.target.value })} />
      <div className="pd-checklist">
        <p className="pd-subhead">Checklist</p>
        {task.checklist.map((c) => (
          <Checkbox key={c.id} label={c.label} isSelected={c.done}
            onChange={(d) => update(task.id, { checklist: task.checklist.map((x) => (x.id === c.id ? { ...x, done: d } : x)) })} />
        ))}
        {!task.checklist.length && <p className="pd-muted">No checklist items yet.</p>}
      </div>
      <ConfirmationDialog title="Delete this task?" description={`“${task.title}” will be removed.`} confirmLabel="Delete task" danger
        trigger={<Button variant="ghost" size="sm" className="pd-delete"><Icon name="trash-2" />Delete task</Button>}
        onConfirm={() => { const t = task; setTasks((ts) => ts.filter((x) => x.id !== t.id)); setSelected(null)
          queue.add({ title: 'Task deleted', description: t.title, action: { label: 'Undo', onPress: () => setTasks((ts) => [t, ...ts]) } }, { timeout: 5000 }) }} />
    </div>
  )

  return (
    <ThemeProvider brand={brand === 'site' ? undefined : brand === 'soft' ? 'soft' : 'bbb'} mode={mode} density={density} className="pd-frame">
      <ToastRegion queue={queue} />
      <AppShell
        label="Acme Tasks" contentLabel={viewName} navigationLabel="Acme Tasks navigation" openNavigationLabel="Open navigation"
        contentWidth="readable" inspector={inspector} inspectorLabel="Task details"
        sidebar={({ compact, onNavigate }) => (
          <>
            {!compact && (
              <WorkspaceSwitcher label="Workspace" workspaces={[{ id: 'acme', label: 'Acme' }, { id: 'personal', label: 'Personal' }]}
                value={workspace} onChange={(id) => { setWorkspace(id); queue.add({ title: `Switched to ${id === 'acme' ? 'Acme' : 'Personal'}` }, { timeout: 3000 }) }} />
            )}
            {!compact && (
              <CommandPalette title="Search Acme" shortcut="k" placeholder="Search or jump to…"
                trigger={<Button variant="secondary" className="pd-search"><Icon name="search" /><span>Search</span><kbd>⌘K</kbd></Button>}
                items={[
                  { id: 'today', label: 'Today', group: 'Go to', description: `${tasks.filter((t) => t.today && t.status !== 'done').length} open tasks` },
                  { id: 'inbox', label: 'Inbox', group: 'Go to' },
                  { id: 'web', label: 'Website relaunch', group: 'Go to' },
                  { id: 'notes', label: 'Notes', group: 'Go to' },
                  { id: 'settings', label: 'Settings', group: 'Go to' },
                  { id: 'theme', label: mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode', group: 'Actions' },
                  { id: 'soft', label: brand === 'soft' ? 'Back to the site theme' : 'Try the Soft brand', group: 'Actions' },
                ]}
                onAction={(id) => {
                  if (id === 'theme') setMode(mode === 'dark' ? 'light' : 'dark')
                  else if (id === 'soft') setBrand(brand === 'soft' ? 'site' : 'soft')
                  else go(id as View)
                }} />
            )}
            <SidebarNavigation label="Acme Tasks" compact={compact} currentId={view} onNavigate={(id) => { go(id as View); onNavigate() }}
              groups={[
                { id: 'main', items: [
                  { id: 'inbox', label: 'Inbox', icon: 'inbox', href: '#inbox', badge: String(tasks.filter((t) => t.project === 'none' && t.status !== 'done').length) },
                  { id: 'today', label: 'Today', icon: 'sun', href: '#today', badge: String(tasks.filter((t) => t.today && t.status !== 'done').length) },
                  { id: 'notes', label: 'Notes', icon: 'file-text', href: '#notes' },
                ] },
                { id: 'projects', label: 'Projects', icon: 'folder', collapsible: true, items: [
                  { id: 'web', label: 'Website relaunch', icon: 'folder', href: '#web' },
                  { id: 'q1', label: 'Q1 planning', icon: 'folder', href: '#q1' },
                ] },
                { id: 'more', items: [{ id: 'settings', label: 'Settings', icon: 'settings', href: '#settings' }] },
              ]} />
          </>
        )}
        sidebarFooter={
          <AccountMenu name="Alex Rivera" email="alex@acme.com"
            trigger={<Button variant="ghost" className="pd-account"><Avatar name="Alex Rivera" size="sm" decorative /><span className="pd-account__copy"><span>Alex Rivera</span><span>alex@acme.com</span></span><Icon name="chevrons-up-down" /></Button>}
            actions={[{ id: 'settings', label: 'Settings' }, { id: 'theme', label: mode === 'dark' ? 'Light mode' : 'Dark mode' }, { id: 'out', label: 'Sign out', danger: true }]}
            onAction={(id) => {
              if (id === 'settings') go('settings')
              else if (id === 'theme') setMode(mode === 'dark' ? 'light' : 'dark')
              else queue.add({ title: 'You stayed signed in', description: 'Signing out is disabled in this demo.' }, { timeout: 3500 })
            }} />
        }
        toolbar={<>
          <Breadcrumbs className="pd-crumbs" items={[{ id: 'ws', label: workspace === 'acme' ? 'Acme' : 'Personal', href: '#ws' }, { id: 'v', label: viewName }]} />
          <NotificationCenter items={notifications}
            onRead={(id) => setNotifications((ns) => ns.map((n) => (n.id === id ? { ...n, unread: false } : n)))}
            onReadAll={() => setNotifications((ns) => ns.map((n) => ({ ...n, unread: false })))}
            onOpenItem={() => go('web')} />
          <ThemeSwitcher value={mode} onChange={setMode} />
        </>}
      >
        <div className="pd-content" data-unread={unread}>{content}</div>
      </AppShell>
    </ThemeProvider>
  )
}
