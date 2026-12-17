import { useEffect, useMemo, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { Alert } from '../../components/Alert/Alert'
import { Badge } from '../../components/Badge/Badge'
import { Button } from '../../components/Button/Button'
import { Checkbox } from '../../components/Checkbox/Checkbox'
import { ConfirmationDialog, ModalDialog } from '../../components/Dialog/Dialog'
import { EmptyState } from '../../components/EmptyState/EmptyState'
import { Icon } from '../../components/Icon/Icon'
import { Progress } from '../../components/Progress/Progress'
import { SearchField } from '../../components/SearchField/SearchField'
import { SegmentedControl } from '../../components/SegmentedControl/SegmentedControl'
import { Select } from '../../components/Select/Select'
import { Sheet } from '../../components/Sheet/Sheet'
import { SidebarNavigation } from '../../components/SidebarNavigation/SidebarNavigation'
import type { SidebarNavigationGroup } from '../../components/SidebarNavigation/SidebarNavigation'
import { TaskRow } from '../../components/TaskRow/TaskRow'
import { TextField } from '../../components/TextField/TextField'
import { Textarea } from '../../components/Textarea/Textarea'
import { ToastRegion } from '../../components/Toast/ToastRegion'
import { createToastQueue } from '../../components/Toast/toastQueue'
import { Tooltip } from '../../components/Tooltip/Tooltip'
import type { Appearance } from '../Gallery/components/GalleryAppearance'
import { useBrandOptions } from '../Themes/themeStore'
import {
  dueInfo,
  isoDate,
  priorityLabels,
  priorityOrder,
  projectStatusLabels,
  seedProjects,
  seedTasks,
  shortDate,
  stageLabels,
} from './productData'
import type { Priority, Project, Stage, Task } from './productData'
import './Product.css'

type ListId = 'inbox' | 'today' | 'upcoming'
type View =
  | { kind: 'list'; list: ListId }
  | { kind: 'project'; id: string }
  | { kind: 'projects' }
  | { kind: 'components' }
  | { kind: 'settings' }
type Placement = 'sheet' | 'pane'

const projects: Project[] = seedProjects()

const lists: { id: ListId; label: string }[] = [
  { id: 'inbox', label: 'Inbox' },
  { id: 'today', label: 'Today' },
  { id: 'upcoming', label: 'Upcoming' },
]

const stageOrder: Stage[] = ['doing', 'next', 'later']

/** Maps a hash such as `#project/launch` to a view. Unknown hashes fall back to the Inbox. */
function parseView(hash: string): View {
  const id = hash.replace(/^#/, '')
  if (id === 'today' || id === 'upcoming' || id === 'inbox') return { kind: 'list', list: id }
  if (id === 'projects') return { kind: 'projects' }
  if (id === 'components') return { kind: 'components' }
  if (id === 'settings') return { kind: 'settings' }
  if (id.startsWith('project/')) {
    const projectId = id.slice('project/'.length)
    if (projects.some((project) => project.id === projectId)) return { kind: 'project', id: projectId }
  }
  return { kind: 'list', list: 'inbox' }
}

function viewId(view: View): string {
  if (view.kind === 'list') return view.list
  if (view.kind === 'project') return `project/${view.id}`
  return view.kind
}

/** Shared toasts for the whole product, so an action anywhere can confirm itself. */
const toasts = createToastQueue()

export function ProductApp({
  appearance,
  onAppearance,
}: {
  appearance: Appearance
  onAppearance: (next: Appearance) => void
}) {
  const [tasks, setTasks] = useState<Task[]>(() => seedTasks())
  const [view, setView] = useState<View>(() => parseView(window.location.hash))
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [placement, setPlacement] = useState<Placement>('sheet')
  const [search, setSearch] = useState('')
  const today = useMemo(() => isoDate(new Date()), [])

  useEffect(() => {
    document.title = 'Taskboard · BBB design system'
  }, [])

  // Back, forward and typed hashes change the view without a reload.
  useEffect(() => {
    const follow = () => {
      setView(parseView(window.location.hash))
      setSelectedId(null)
    }
    window.addEventListener('hashchange', follow)
    return () => window.removeEventListener('hashchange', follow)
  }, [])

  const selected = tasks.find((task) => task.id === selectedId) ?? null

  function go(next: View) {
    setView(next)
    setSelectedId(null)
    if (window.location.hash !== `#${viewId(next)}`) window.location.hash = viewId(next)
  }

  function update(id: string, patch: Partial<Task>) {
    setTasks((current) => current.map((task) => (task.id === id ? { ...task, ...patch } : task)))
  }

  function setDone(task: Task, done: boolean) {
    update(task.id, { status: done ? 'done' : 'open' })
    toasts.add({
      title: done ? `Completed “${task.title}”` : `Reopened “${task.title}”`,
      action: { label: 'Undo', onPress: () => update(task.id, { status: task.status }) },
    })
  }

  function addTask(title: string, projectId: string | null) {
    const task: Task = {
      id: `t${Date.now()}`,
      title,
      notes: '',
      status: 'open',
      stage: 'next',
      priority: 'none',
      projectId,
      due: null,
    }
    setTasks((current) => [task, ...current])
    toasts.add({ title: `Added “${title}”` })
  }

  function deleteTask(task: Task) {
    setTasks((current) => current.filter((entry) => entry.id !== task.id))
    setSelectedId(null)
    toasts.add({ title: `Deleted “${task.title}”` })
  }

  const openTask = (task: Task) => setSelectedId(task.id)
  const listProps = { today, selectedId, onDone: setDone, onOpen: openTask }

  // Same shape as the work-manager: a few pages in the sidebar, the task lists at the top of the content.
  const sidebarGroups: SidebarNavigationGroup[] = [
    {
      id: 'pages',
      items: [
        { id: 'projects', label: 'Projects', icon: 'folder', href: '#projects' },
        { id: 'components', label: 'Components', icon: 'layout-grid', href: '#components' },
        { id: 'settings', label: 'Settings', icon: 'settings', href: '#settings' },
      ],
    },
  ]

  const counts: Record<ListId, number> = {
    inbox: tasks.filter((task) => task.status === 'open').length,
    today: tasks.filter((task) => task.status === 'open' && task.due !== null && task.due <= today).length,
    upcoming: tasks.filter((task) => task.status === 'open' && task.due !== null && task.due >= today).length,
  }

  const term = search.trim().toLowerCase()
  const matches = term ? tasks.filter((task) => task.title.toLowerCase().includes(term)) : []

  const detail = selected ? (
    <TaskDetail
      key={selected.id}
      task={selected}
      today={today}
      onSave={(patch) => update(selected.id, patch)}
      onDelete={() => deleteTask(selected)}
      onClose={placement === 'pane' ? () => setSelectedId(null) : undefined}
    />
  ) : null

  const shellClass = `product-shell${placement === 'pane' && selected ? ' product-shell--pane' : ''}`
  const currentPage = view.kind === 'list' ? undefined : view.kind === 'project' ? 'projects' : viewId(view)

  return (
    <div className={shellClass}>
      <aside className="product-sidebar" aria-label="Taskboard">
        <SidebarNavigation
          label="Pages"
          groups={sidebarGroups}
          currentId={term ? undefined : currentPage}
          onNavigate={(id) => go(parseView(`#${id}`))}
        />
        <p className="product-sidebar__note">A reference product for the BBB components. Sample data resets on reload.</p>
        <a className="product-sidebar__back" href={`${import.meta.env.BASE_URL}`}>
          Back to BBB
        </a>
      </aside>

      <div className="product-content">
        <header className="product-topbar">
          <SearchField
            label="Search tasks"
            placeholder="Search tasks…"
            value={search}
            onChange={setSearch}
          />
        </header>

        <main className="product-main" aria-label="Main">
          {term ? (
            <>
              <h1>Search results</h1>
              <p className="product-hint" aria-live="polite">{matches.length} {matches.length === 1 ? 'task' : 'tasks'}</p>
              {matches.length === 0
                ? <EmptyState icon="sparkles" title="No matching tasks" description="Try a different search term." />
                : <TaskList tasks={matches} today={today} selectedId={selectedId} onDone={setDone} onOpen={openTask} />}
            </>
          ) : (
            <>
              <div className="product-switcher-row">
                <ListSwitcher current={view.kind === 'list' ? view.list : undefined} counts={counts} onChange={(list) => go({ kind: 'list', list })} />
                {(view.kind === 'list' || view.kind === 'project') && (
                  <Button variant="primary" onPress={focusQuickAdd}>
                    <Icon name="plus" /> New task
                  </Button>
                )}
              </div>

              {view.kind === 'list' && (
                <>
                  <h1 className="product-visually-hidden">{lists.find((list) => list.id === view.list)?.label}</h1>
                  <QuickAdd label="Add a task" onAdd={(title) => addTask(title, null)} />
                  {view.list === 'inbox' && <InboxView tasks={tasks} {...listProps} />}
                  {view.list === 'today' && <TodayView tasks={tasks} {...listProps} />}
                  {view.list === 'upcoming' && <UpcomingView tasks={tasks} {...listProps} />}
                </>
              )}

              {view.kind === 'project' && (
                <ProjectPage
                  project={projects.find((project) => project.id === view.id)!}
                  tasks={tasks.filter((task) => task.projectId === view.id)}
                  {...listProps}
                  onAdd={(title) => addTask(title, view.id)}
                />
              )}

              {view.kind === 'projects' && <ProjectsView tasks={tasks} />}

              {view.kind === 'components' && <ComponentsView />}

              {view.kind === 'settings' && (
                <SettingsView
                  appearance={appearance}
                  onAppearance={onAppearance}
                  placement={placement}
                  onPlacement={setPlacement}
                  onReset={() => {
                    setTasks(seedTasks())
                    toasts.add({ title: 'Sample tasks restored' })
                  }}
                />
              )}
            </>
          )}
        </main>
      </div>

      {placement === 'pane' && selected && (
        <aside className="product-pane" aria-label="Task details">
          {detail}
        </aside>
      )}

      {placement === 'sheet' && (
        <Sheet
          trigger={hiddenTrigger}
          title={selected?.title ?? 'Task'}
          open={Boolean(selected)}
          onOpenChange={(open) => {
            if (!open) setSelectedId(null)
          }}
          className="product-sheet"
        >
          {detail}
        </Sheet>
      )}

      <ToastRegion queue={toasts} />
    </div>
  )
}

/**
 * Sheets and confirmations open from state, not from a button. Their dialog API still wants a pressable
 * trigger, so this one is hidden from view and from assistive technology.
 */
const hiddenTrigger = <Button variant="ghost" className="product-hidden-trigger" aria-hidden="true" />

/** Inbox, Today and Upcoming are three ways of looking at the same task list, so they sit as text at the top. */
function ListSwitcher({
  current,
  counts,
  onChange,
}: {
  current?: ListId
  counts: Record<ListId, number>
  onChange: (list: ListId) => void
}) {
  return (
    <nav className="product-switcher" aria-label="Task lists">
      {lists.map((list) => (
        <Button
          key={list.id}
          variant="ghost"
          size="sm"
          className="product-switcher__item"
          aria-current={current === list.id ? 'page' : undefined}
          onPress={() => onChange(list.id)}
        >
          {list.label}
          {counts[list.id] > 0 && <span className="product-switcher__count">{counts[list.id]}</span>}
        </Button>
      ))}
    </nav>
  )
}

/** The primary button focuses whichever quick-add field the page shows. */
function focusQuickAdd() {
  document.querySelector<HTMLInputElement>('.product-main .product-quick-add input')?.focus()
}

/** Every project with its progress, so the Projects page reads like the work-manager's collections. */
function ProjectsView({ tasks }: { tasks: Task[] }) {
  return (
    <section className="product-projects" aria-label="Projects">
      <h1>Projects</h1>
      <ul className="product-project-list">
        {projects.map((project) => {
          const own = tasks.filter((task) => task.projectId === project.id)
          const done = own.filter((task) => task.status === 'done').length
          return (
            <li key={project.id}>
              <a className="product-project-row" href={`#project/${project.id}`}>
                <span className="product-project-row__name">{project.name}</span>
                <span className="product-hint">{project.description}</span>
                <span className="product-project-row__meta">
                  {projectStatusLabels[project.status]} · {done} of {own.length} done
                </span>
              </a>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

function QuickAdd({ label, onAdd }: { label: string; onAdd: (title: string) => void }) {
  const [value, setValue] = useState('')
  const [error, setError] = useState<string | undefined>()

  function submit(event: FormEvent) {
    event.preventDefault()
    const title = value.trim()
    if (!title) {
      setError('Write a task first.')
      return
    }
    onAdd(title)
    setValue('')
    setError(undefined)
  }

  return (
    <form className="product-quick-add" onSubmit={submit} noValidate>
      <TextField
        label={label}
        hideLabel
        placeholder={`${label}, then press Enter`}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        error={error}
        variant="plain"
        leadingIcon={<Icon name="plus" />}
      />
    </form>
  )
}

type ListProps = {
  today: string
  selectedId: string | null
  onDone: (task: Task, done: boolean) => void
  onOpen: (task: Task) => void
}

function InboxView({ tasks, ...props }: ListProps & { tasks: Task[] }) {
  const open = tasks.filter((task) => task.status === 'open')
  const done = tasks.filter((task) => task.status === 'done')
  return (
    <>
      {open.length === 0 ? (
        <EmptyState icon="check" title="Inbox zero" description="Everything is done or waiting in a project." />
      ) : (
        <TaskList tasks={open} {...props} />
      )}
      <CompletedSection tasks={done} {...props} />
    </>
  )
}

function TodayView({ tasks, today, ...props }: ListProps & { tasks: Task[] }) {
  const open = tasks.filter((task) => task.status === 'open' && task.due !== null)
  const overdue = open.filter((task) => task.due! < today)
  const dueToday = open.filter((task) => task.due === today)
  if (overdue.length + dueToday.length === 0)
    return <EmptyState icon="sun" title="Nothing due today" description="Pick something from Upcoming, or enjoy the quiet." />
  return (
    <>
      {overdue.length > 0 && <Group title="Overdue" count={overdue.length}><TaskList tasks={overdue} today={today} {...props} /></Group>}
      {dueToday.length > 0 && <Group title="Today" count={dueToday.length}><TaskList tasks={dueToday} today={today} {...props} /></Group>}
    </>
  )
}

function UpcomingView({ tasks, today, ...props }: ListProps & { tasks: Task[] }) {
  const dated = tasks
    .filter((task) => task.status === 'open' && task.due !== null && task.due >= today)
    .sort((a, b) => (a.due ?? '').localeCompare(b.due ?? ''))
  if (dated.length === 0) return <EmptyState icon="calendar" title="Nothing scheduled" description="Tasks with a date show up here in order." />

  // Group by day, so each date reads as one line of work.
  const days = [...new Set(dated.map((task) => task.due!))]
  return (
    <>
      {days.map((day) => {
        const items = dated.filter((task) => task.due === day)
        return (
          <Group key={day} title={shortDate(day)} count={items.length}>
            <TaskList tasks={items} today={today} {...props} />
          </Group>
        )
      })}
    </>
  )
}

function ProjectPage({
  project,
  tasks,
  onAdd,
  ...props
}: ListProps & { project: Project; tasks: Task[]; onAdd: (title: string) => void }) {
  const open = tasks.filter((task) => task.status === 'open')
  const done = tasks.filter((task) => task.status === 'done')
  const percent = tasks.length === 0 ? 0 : Math.round((done.length / tasks.length) * 100)
  const dueLabel = project.due ? shortDate(project.due) : 'No date'
  return (
    <>
      <header className="product-project-head">
        <div className="product-project-head__title">
          <h1>{project.name}</h1>
          <Badge tone={project.status === 'at-risk' ? 'warning' : 'success'} dot>
            {projectStatusLabels[project.status]}
          </Badge>
        </div>
        <p className="product-hint">{project.description}</p>
        <div className="product-project-head__meta">
          <span>Due {dueLabel}</span>
          <span>{done.length} of {tasks.length} done</span>
        </div>
        <Progress label={`${project.name} progress`} value={percent} />
      </header>

      <QuickAdd label={`Add to ${project.name}`} onAdd={onAdd} />

      {stageOrder.map((stage) => {
        const items = open.filter((task) => task.stage === stage)
        if (items.length === 0) return null
        return (
          <Group key={stage} title={stageLabels[stage]} count={items.length}>
            <TaskList tasks={items} {...props} />
          </Group>
        )
      })}

      <CompletedSection tasks={done} {...props} />
      {open.length === 0 && done.length === 0 && (
        <EmptyState icon="folder" title="No tasks yet" description="Add the first one above." />
      )}
    </>
  )
}

/** A titled part of a list. The count tells you what is inside before you open it. */
function Group({ title, count, children }: { title: string; count: number; children: ReactNode }) {
  return (
    <section className="product-group" aria-label={title}>
      <h2 className="product-group__title">
        {title} <span className="product-group__count">{count}</span>
      </h2>
      {children}
    </section>
  )
}

/** Completed work is kept out of the way at the bottom and opens on request. */
function CompletedSection({ tasks, ...props }: ListProps & { tasks: Task[] }) {
  if (tasks.length === 0) return null
  return (
    <details className="product-completed">
      <summary>
        Completed <span className="product-group__count">{tasks.length}</span>
      </summary>
      <TaskList tasks={tasks} {...props} />
    </details>
  )
}

function TaskList({
  tasks,
  today = '',
  selectedId,
  onDone,
  onOpen,
}: ListProps & { tasks: Task[] }) {
  return (
    <ul className="product-list" aria-label="Tasks">
      {tasks.map((task) => (
        <li key={task.id}>
          <TaskItem task={task} today={today} onDone={onDone} onOpen={onOpen} selected={selectedId === task.id} />
        </li>
      ))}
    </ul>
  )
}

function TaskItem({
  task,
  today,
  onDone,
  onOpen,
  selected,
}: {
  task: Task
  today: string
  onDone: (task: Task, done: boolean) => void
  onOpen: (task: Task) => void
  selected: boolean
}) {
  const due = dueInfo(task.due, today)
  const project = projects.find((entry) => entry.id === task.projectId)
  return (
    <TaskRow
      title={task.title}
      completed={task.status === 'done'}
      onCompletedChange={(done) => onDone(task, done)}
      onOpen={() => onOpen(task)}
      selected={selected}
      meta={
        <>
          {project && <span>{project.name}</span>}
          {due && <Badge tone={due.tone === 'warning' ? 'warning' : due.tone === 'accent' ? 'accent' : 'neutral'}>{due.label}</Badge>}
        </>
      }
      trailing={task.priority !== 'none' ? <Badge tone={task.priority === 'high' ? 'accent' : 'neutral'}>{priorityLabels[task.priority]}</Badge> : undefined}
    />
  )
}

/** Task editor used in the sheet or the side pane. Edits stay local until Save. */
function TaskDetail({
  task,
  today,
  onSave,
  onDelete,
  onClose,
}: {
  task: Task
  today: string
  onSave: (patch: Partial<Task>) => void
  onDelete: () => void
  onClose?: () => void
}) {
  const [title, setTitle] = useState(task.title)
  const [notes, setNotes] = useState(task.notes)
  const [done, setDone] = useState(task.status === 'done')
  const [priority, setPriority] = useState<Priority>(task.priority)
  const [projectId, setProjectId] = useState(task.projectId ?? 'none')
  const [due, setDue] = useState(task.due ?? '')
  const [confirming, setConfirming] = useState(false)
  const titleError = title.trim() ? undefined : 'Give the task a title.'
  const dirty =
    title !== task.title ||
    notes !== task.notes ||
    done !== (task.status === 'done') ||
    priority !== task.priority ||
    projectId !== (task.projectId ?? 'none') ||
    (due || null) !== task.due
  const info = dueInfo(task.due, today)

  function save() {
    if (titleError) return
    onSave({
      title: title.trim(),
      notes,
      status: done ? 'done' : 'open',
      priority,
      projectId: projectId === 'none' ? null : projectId,
      due: due || null,
    })
    toasts.add({ title: 'Changes saved' })
  }

  return (
    <div className="product-detail">
      <div className="product-detail__head">
        {info && <Badge tone={info.tone === 'warning' ? 'warning' : info.tone === 'accent' ? 'accent' : 'neutral'}>{info.label}</Badge>}
        {onClose && (
          <Tooltip content="Close the details">
            <Button variant="ghost" size="sm" onPress={onClose} aria-label="Close details">
              <Icon name="x" />
            </Button>
          </Tooltip>
        )}
      </div>

      <TextField label="Title" value={title} onChange={(event) => setTitle(event.target.value)} error={titleError} variant="outlined" />
      <Textarea label="Notes" value={notes} onChange={(event) => setNotes(event.target.value)} variant="outlined" />

      <div className="product-attributes">
        <Checkbox label="Completed" isSelected={done} onChange={setDone} />
        <Select
          label="Project"
          variant="plain"
          options={[{ id: 'none', label: 'Inbox (no project)' }, ...projects.map((project) => ({ id: project.id, label: project.name }))]}
          value={projectId}
          onChange={setProjectId}
        />
        <Select
          label="Priority"
          variant="plain"
          options={priorityOrder.map((entry) => ({ id: entry, label: priorityLabels[entry] }))}
          value={priority}
          onChange={(value) => setPriority(value as Priority)}
        />
        <TextField label="Due date" variant="plain" type="date" value={due} onChange={(event) => setDue(event.target.value)} />
      </div>

      <div className="product-detail__actions">
        <Button variant="primary" onPress={save} disabled={!dirty || Boolean(titleError)}>
          Save changes
        </Button>
        <Button variant="ghost" onPress={() => setConfirming(true)}>
          Delete
        </Button>
      </div>

      <ConfirmationDialog
        trigger={hiddenTrigger}
        title="Delete this task?"
        description="The task and its notes are removed from this session."
        confirmLabel="Delete task"
        danger
        open={confirming}
        onOpenChange={setConfirming}
        onConfirm={onDelete}
      />
    </div>
  )
}

/** One setting: a label and a short explanation on the left, the control on the right, no boxes around it. */
function SettingRow({ label, description, children }: { label: string; description?: string; children: ReactNode }) {
  return (
    <div className="product-setting">
      <div>
        <div className="product-setting__label">{label}</div>
        {description && <div className="product-hint">{description}</div>}
      </div>
      <div className="product-setting__control">{children}</div>
    </div>
  )
}

function SettingsView({
  appearance,
  onAppearance,
  placement,
  onPlacement,
  onReset,
}: {
  appearance: Appearance
  onAppearance: (next: Appearance) => void
  placement: Placement
  onPlacement: (next: Placement) => void
  onReset: () => void
}) {
  const brandOptions = useBrandOptions()
  return (
    <div className="product-settings">
      <h1>Settings</h1>
      <section className="product-settings__section" aria-label="Appearance">
        <SettingRow label="Theme" description="Follow the system, or pick one.">
          <Select
            label="Theme"
            hideLabel
            variant="plain"
            options={[
              { id: 'system', label: 'System' },
              { id: 'light', label: 'Light' },
              { id: 'dark', label: 'Dark' },
            ]}
            value={appearance.mode}
            onChange={(value) => onAppearance({ ...appearance, mode: value as Appearance['mode'] })}
          />
        </SettingRow>
        <SettingRow label="Density" description="Compact tightens rows and controls. Text keeps its size.">
          <Select
            label="Density"
            hideLabel
            variant="plain"
            options={[
              { id: 'comfortable', label: 'Comfortable' },
              { id: 'compact', label: 'Compact' },
            ]}
            value={appearance.density}
            onChange={(value) => onAppearance({ ...appearance, density: value as Appearance['density'] })}
          />
        </SettingRow>
        <SettingRow label="Brand" description="The colour set the product uses, including themes made in the BBB theme studio.">
          <Select
            label="Brand"
            hideLabel
            variant="plain"
            options={brandOptions}
            value={brandOptions.some(option => option.id === appearance.brand) ? appearance.brand : 'bbb'}
            onChange={(value) => onAppearance({ ...appearance, brand: String(value) })}
          />
        </SettingRow>
      </section>

      <section className="product-settings__section" aria-label="Tasks">
        <SettingRow label="Task details" description="Where a task opens: over the list, or beside it.">
          <Select
            label="Task details"
            hideLabel
            variant="plain"
            options={[
              { id: 'sheet', label: 'Sheet' },
              { id: 'pane', label: 'Side pane' },
            ]}
            value={placement}
            onChange={(value) => onPlacement(value as Placement)}
          />
        </SettingRow>
        <SettingRow label="Sample tasks" description="Changes live in memory. Restore to get the starting tasks back.">
          <Button variant="secondary" size="sm" onPress={onReset}>
            Restore
          </Button>
        </SettingRow>
      </section>
    </div>
  )
}

/**
 * Every shared component in one place, with the states that matter: this view checks that the
 * components still work together, not just in isolation.
 */
function ComponentsView() {
  const [choice, setChoice] = useState('daily')
  const [notes, setNotes] = useState('')
  const [option, setOption] = useState('launch')
  const [agreed, setAgreed] = useState(false)
  return (
    <div className="product-kit">
      <h1>Components</h1>
      <section className="product-section">
        <h2>Buttons</h2>
        <div className="product-kit__row">
          <Button variant="primary">Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
          <Button variant="primary" disabled>
            Disabled
          </Button>
          <Button variant="secondary" size="sm">
            Small
          </Button>
        </div>
      </section>

      <section className="product-section">
        <h2>Badges</h2>
        <div className="product-kit__row">
          <Badge>Neutral</Badge>
          <Badge tone="accent">Accent</Badge>
          <Badge tone="success" dot>
            Done
          </Badge>
          <Badge tone="warning">Overdue</Badge>
        </div>
      </section>

      <section className="product-section">
        <h2>Fields</h2>
        <div className="product-kit__grid">
          <TextField label="Name" hint="Shown on the card." variant="outlined" />
          <TextField label="Quick add" placeholder="Add a task" variant="plain" />
          <Select label="Project" options={projects.map((project) => ({ id: project.id, label: project.name }))} value={option} onChange={setOption} />
          <Select label="Density" variant="plain" options={[{ id: 'comfortable', label: 'Comfortable' }, { id: 'compact', label: 'Compact' }]} value="comfortable" onChange={() => undefined} />
          <Textarea label="Notes" value={notes} onChange={(event) => setNotes(event.target.value)} variant="outlined" />
          <div>
            <SegmentedControl
              label="Summary frequency"
              options={[
                { value: 'daily', label: 'Daily' },
                { value: 'weekly', label: 'Weekly' },
              ]}
              value={choice}
              onChange={setChoice}
            />
          </div>
          <Checkbox label="Send me a summary" isSelected={agreed} onChange={setAgreed} />
        </div>
      </section>

      <section className="product-section">
        <h2>Feedback</h2>
        <Alert title="Heads up" tone="info">
          The sample data resets when you reload the page.
        </Alert>
        <Alert title="Check the date" tone="warning">
          One task is overdue.
        </Alert>
        <Progress label="Launch progress" value={60} />
        <EmptyState icon="inbox" title="Nothing here yet" description="When there is work to show, it appears here." action={<Button variant="secondary">Add a task</Button>} />
      </section>

      <section className="product-section">
        <h2>Overlays</h2>
        <div className="product-kit__row">
          <ModalDialog
            trigger={<Button variant="secondary">Open a dialog</Button>}
            title="Share this list"
            description="Anyone with the link can view the list."
            footer={(close) => <Button variant="primary" onPress={close}>Done</Button>}
          >
            <TextField label="Link" value="https://example.com/list/launch" readOnly variant="outlined" />
          </ModalDialog>
          <Tooltip content="Opens the task editor">
            <Button variant="ghost">Hover for a tip</Button>
          </Tooltip>
        </div>
      </section>
    </div>
  )
}
