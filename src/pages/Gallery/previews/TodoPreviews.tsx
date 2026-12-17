import { useState } from 'react'
import { AppShell } from '../../../components/AppShell/AppShell'
import { SidebarNavigation } from '../../../components/SidebarNavigation/SidebarNavigation'
import { TaskRow } from '../../../components/TaskRow/TaskRow'
import { Checkbox } from '../../../components/Checkbox/Checkbox'
import { Button } from '../../../components/Button/Button'
import { Icon } from '../../../components/Icon/Icon'
import { Badge } from '../../../components/Badge/Badge'
import { PageHeader } from '../../../components/PageHeader/PageHeader'
import { DescriptionList } from '../../../components/DescriptionList/DescriptionList'
import { SearchField } from '../../../components/SearchField/SearchField'
import './TodoPreviews.css'

type Priority = 1 | 2 | 3 | 4
const priority = (p: Priority) => `var(--bbb-color-priority-${p})`

export function PriorityCheckboxPreview() {
  return (
    <div className="preview-stack">
      <div className="preview-row">
        {([1, 2, 3, 4] as Priority[]).map(p => (
          <Checkbox key={p} label={`Priority ${p}`} color={priority(p)} defaultSelected={p === 2} />
        ))}
      </div>
      <p className="preview-note">
        <code>color</code> accepts any CSS color or token. Hover previews the check; checked fills with the color.
      </p>
    </div>
  )
}

const seed = [
  { id: 'a', title: 'Finalize homepage hero copy', p: 1 as Priority, project: 'Website relaunch', due: 'Today 10:00', done: false },
  { id: 'b', title: 'Review pull request: pricing page', p: 2 as Priority, project: 'Website relaunch', due: 'Today 14:00', done: false },
  { id: 'c', title: 'Weekly 1:1 with Maya', p: 3 as Priority, project: 'Q1 planning', due: 'Today 16:30', done: false },
  { id: 'd', title: 'Water the plants', p: 4 as Priority, project: 'Home', due: 'Today', done: true },
]

export function PriorityTaskRowPreview() {
  const [tasks, setTasks] = useState(seed)
  return (
    <div className="todo-preview-list">
      {tasks.map(t => (
        <TaskRow key={t.id} title={t.title} color={priority(t.p)} completed={t.done}
          onCompletedChange={done => setTasks(ts => ts.map(x => x.id === t.id ? { ...x, done } : x))}
          meta={<><span>{t.project}</span><span>{t.due}</span></>}
          trailing={t.p < 4 ? <Badge tone={t.p === 1 ? 'warning' : 'neutral'}>P{t.p}</Badge> : undefined} />
      ))}
    </div>
  )
}

export function AppShellPreview() {
  const [tasks, setTasks] = useState(seed)
  const [view, setView] = useState('today')
  const [selected, setSelected] = useState<string | null>('a')
  const task = tasks.find(t => t.id === selected)
  const open = tasks.filter(t => !t.done).length

  return (
    <div className="todo-preview-frame">
      <AppShell
        label="Tasks app example"
        contentLabel="Today"
        navigationLabel="Lists"
        openNavigationLabel="Open lists"
        sidebar={({ compact, onNavigate }) => (
          <>
            {!compact && <SearchField label="Search tasks" placeholder="Search" variant="subtle" />}
            <SidebarNavigation label="Lists" compact={compact} currentId={view}
              onNavigate={id => { setView(id); onNavigate() }}
              groups={[
                { id: 'smart', items: [
                  { id: 'inbox', label: 'Inbox', icon: 'inbox', href: '#inbox', badge: '3' },
                  { id: 'today', label: 'Today', icon: 'sun', href: '#today', badge: String(open) },
                  { id: 'upcoming', label: 'Upcoming', icon: 'calendar', href: '#upcoming' },
                ] },
                { id: 'later', items: [
                  { id: 'anytime', label: 'Anytime', icon: 'layers', href: '#anytime' },
                  { id: 'logbook', label: 'Logbook', icon: 'circle-check', href: '#logbook' },
                ] },
                { id: 'projects', label: 'Projects', items: [
                  { id: 'web', label: 'Website relaunch', icon: 'folder', href: '#web', badge: '6' },
                  { id: 'q1', label: 'Q1 planning', icon: 'folder', href: '#q1', badge: '4' },
                ] },
              ]} />
          </>
        )}
        sidebarFooter={<p className="todo-preview-streak">12-day streak</p>}
        toolbar={<Button variant="ghost" size="sm"><Icon name="sliders-horizontal" />Display</Button>}
        inspectorLabel="Task details"
        inspector={task && (
          <div className="todo-preview-inspector">
            <div className="todo-preview-inspector__bar">
              <span>{task.project}</span>
              <Button variant="ghost" size="sm" iconOnly aria-label="Close task details" onPress={() => setSelected(null)}>
                <Icon name="x" />
              </Button>
            </div>
            <h4>{task.title}</h4>
            <DescriptionList items={[
              { id: 'due', label: 'Date', value: task.due },
              { id: 'priority', label: 'Priority', value: `Priority ${task.p}` },
              { id: 'project', label: 'Project', value: task.project },
            ]} />
          </div>
        )}
      >
        <PageHeader headingLevel={4} eyebrow="Thursday, December 17" title="Today" description={`${open} tasks planned.`}
          actions={<Button><Icon name="plus" />New task</Button>} />
        <div className="todo-preview-list">
          {tasks.map(t => (
            <TaskRow key={t.id} title={t.title} color={priority(t.p)} completed={t.done} selected={t.id === selected}
              onOpen={() => setSelected(t.id)}
              onCompletedChange={done => setTasks(ts => ts.map(x => x.id === t.id ? { ...x, done } : x))}
              meta={<><span>{t.project}</span><span>{t.due}</span></>} />
          ))}
        </div>
      </AppShell>
    </div>
  )
}
