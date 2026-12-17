/**
 * Field styles in context: each style shown in the kind of screen it is made for,
 * so the choice reads as a product decision rather than a visual preference.
 */
import { useState } from 'react'
import { SegmentedControl } from '../../../components/SegmentedControl/SegmentedControl'
import { TextField } from '../../../components/TextField/TextField'
import { PasswordField } from '../../../components/PasswordField/PasswordField'
import { Textarea } from '../../../components/Textarea/Textarea'
import { Select } from '../../../components/Select/Select'
import { Combobox } from '../../../components/Combobox/Combobox'
import { DatePicker } from '../../../components/DatePicker/DatePicker'
import { RadioGroup } from '../../../components/RadioGroup/RadioGroup'
import { Checkbox } from '../../../components/Checkbox/Checkbox'
import { Button } from '../../../components/Button/Button'
import { Link } from '../../../components/Link/Link'
import { SearchField } from '../../../components/SearchField/SearchField'
import { TaskRow } from '../../../components/TaskRow/TaskRow'
import { Badge } from '../../../components/Badge/Badge'
import { BrandLogo } from '../../../components/BrandLogo/BrandLogo'
import { Avatar } from '../../../components/Avatar/Avatar'
import { Icon } from '../../../components/Icon/Icon'
import './FieldScenarios.css'

type Scenario = 'outlined' | 'filled' | 'subtle' | 'plain'

const notes: Record<Scenario, { title: string; why: string }> = {
  outlined: { title: 'Outlined · a create form', why: 'The default for everyday forms. Clear edges make a group of different fields easy to scan and compare.' },
  filled: { title: 'Filled · a sign-in screen', why: 'Short, focused, single-column. The floating label keeps the form compact and prominent.' },
  subtle: { title: 'Subtle · a filter toolbar', why: 'Supporting controls should not compete with the content they filter. No edges, just a quiet fill.' },
  plain: { title: 'Plain · inline editing', why: 'The page itself is the form. Fields appear on hover and focus, so reading comes first.' },
}

function OutlinedScenario() {
  return (
    <div className="fs-dialog" role="group" aria-label="New project form">
      <header className="fs-dialog__header">
        <div>
          <h4 className="fs-title">New project</h4>
          <p className="fs-muted">Projects group related tasks and keep their people in one place.</p>
        </div>
        <Button variant="ghost" size="sm" iconOnly aria-label="Close"><Icon name="x" /></Button>
      </header>
      <div className="fs-grid">
        <TextField label="Project name" placeholder="Website relaunch" required className="fs-span-2" />
        <TextField label="Key" defaultValue="WEB" hint="Used in task IDs, like WEB-12." />
        <Combobox label="Owner" placeholder="Choose a person" options={[
          { id: 'alex', label: 'Alex Rivera' }, { id: 'maya', label: 'Maya Chen' }, { id: 'jonas', label: 'Jonas Berg' },
        ]} />
        <Textarea label="Description" placeholder="What is this project about?" rows={3} className="fs-span-2" />
        <DatePicker label="Target date" />
        <Select label="Template" defaultValue="blank" options={[
          { id: 'blank', label: 'Blank project' }, { id: 'launch', label: 'Product launch' }, { id: 'sprint', label: 'Two-week sprint' },
        ]} />
        <RadioGroup label="Visibility" defaultValue="team" className="fs-span-2" options={[
          { value: 'team', label: 'Team', description: 'Everyone in Acme can find it.' },
          { value: 'private', label: 'Private', description: 'Only people you invite.' },
        ]} />
      </div>
      <footer className="fs-dialog__footer">
        <Button variant="secondary">Cancel</Button>
        <Button>Create project</Button>
      </footer>
    </div>
  )
}

function FilledScenario() {
  return (
    <div className="fs-auth">
      <div className="fs-auth__card" role="group" aria-label="Sign in form">
        <div className="fs-auth__brand"><BrandLogo /></div>
        <h4 className="fs-title fs-center">Welcome back</h4>
        <p className="fs-muted fs-center">Sign in to continue to your workspace.</p>
        <TextField variant="filled" label="Email" type="email" defaultValue="alex@acme.com" autoComplete="off" />
        <PasswordField variant="filled" label="Password" defaultValue="correct-horse" />
        <div className="fs-auth__row">
          <Checkbox label="Keep me signed in" defaultSelected />
          <Link href="#forgot">Forgot password?</Link>
        </div>
        <Button className="fs-full">Sign in</Button>
        <div className="fs-divider"><span>or</span></div>
        <Button variant="secondary" className="fs-full">Continue with SSO</Button>
        <p className="fs-muted fs-center">New here? <Link href="#signup">Create an account</Link></p>
      </div>
    </div>
  )
}

const tasks = [
  { id: 'a', title: 'Finalize homepage hero copy', meta: ['Design', 'Today'], p: 1, who: 'Alex Rivera' },
  { id: 'b', title: 'Review pull request: pricing page', meta: ['Build', 'Today'], p: 2, who: 'Jonas Berg' },
  { id: 'c', title: 'QA on mobile breakpoints', meta: ['Build', 'Sun'], p: 3, who: 'Maya Chen' },
  { id: 'd', title: 'Set up analytics dashboards', meta: ['Launch', 'Tue'], p: 3, who: 'Jonas Berg' },
  { id: 'e', title: 'Launch announcement email', meta: ['Launch', 'Dec 25'], p: 1, who: 'Alex Rivera' },
]

function SubtleScenario() {
  const [done, setDone] = useState<string[]>([])
  return (
    <div className="fs-list">
      <div className="fs-toolbar" role="toolbar" aria-label="Filter tasks">
        <div className="fs-toolbar__search"><SearchField label="Search tasks" placeholder="Search tasks" variant="subtle" /></div>
        <Select label="Status" hideLabel variant="subtle" defaultValue="open" options={[
          { id: 'open', label: 'Open' }, { id: 'done', label: 'Done' }, { id: 'all', label: 'All statuses' },
        ]} />
        <Select label="Assignee" hideLabel variant="subtle" defaultValue="anyone" options={[
          { id: 'anyone', label: 'Anyone' }, { id: 'me', label: 'Assigned to me' }, { id: 'none', label: 'Unassigned' },
        ]} />
        <Select label="Sort" hideLabel variant="subtle" defaultValue="priority" options={[
          { id: 'priority', label: 'Priority' }, { id: 'due', label: 'Due date' }, { id: 'created', label: 'Newest' },
        ]} />
        <Button variant="ghost" size="sm">Clear</Button>
      </div>
      <div className="fs-list__rows">
        {tasks.map((t) => (
          <TaskRow key={t.id} title={t.title} color={`var(--bbb-color-priority-${t.p})`}
            completed={done.includes(t.id)}
            onCompletedChange={(c) => setDone((d) => (c ? [...d, t.id] : d.filter((x) => x !== t.id)))}
            meta={<>{t.meta.map((m) => <span key={m}>{m}</span>)}</>}
            trailing={<Avatar name={t.who} size="sm" />} />
        ))}
      </div>
    </div>
  )
}

function PlainScenario() {
  return (
    <div className="fs-doc" role="group" aria-label="Task details">
      <p className="fs-muted fs-crumb">Website relaunch <Icon name="chevron-right" /> Design</p>
      <TextField variant="plain" label="Task title" hideLabel defaultValue="Finalize homepage hero copy" className="fs-doc__title" />
      <dl className="fs-props">
        <dt>Status</dt>
        <dd><Select label="Status" hideLabel variant="plain" defaultValue="progress" options={[
          { id: 'todo', label: 'To do' }, { id: 'progress', label: 'In progress' }, { id: 'done', label: 'Done' },
        ]} /></dd>
        <dt>Assignee</dt>
        <dd className="fs-props__static"><Avatar name="Alex Rivera" size="sm" /> Alex Rivera</dd>
        <dt>Due</dt>
        <dd><Select label="Due" hideLabel variant="plain" defaultValue="today" options={[
          { id: 'today', label: 'Today, 10:00' }, { id: 'tomorrow', label: 'Tomorrow' }, { id: 'friday', label: 'Friday' },
        ]} /></dd>
        <dt>Labels</dt>
        <dd className="fs-props__static"><Badge>deep-work</Badge><Badge tone="accent">launch</Badge></dd>
        <dt>Estimate</dt>
        <dd><TextField variant="plain" label="Estimate" hideLabel defaultValue="1h 30m" /></dd>
      </dl>
      <Textarea variant="plain" label="Description" hideLabel rows={3} className="fs-doc__body"
        defaultValue={'Keep it under 12 words. Test two variants with the team before lunch, then pick the one that reads best on mobile.'} />
    </div>
  )
}

export function FieldScenariosPreview() {
  const [scenario, setScenario] = useState<Scenario>('outlined')
  return (
    <div className="fs">
      <div className="fs__head">
        <SegmentedControl label="Field style" value={scenario} onChange={(v) => setScenario(v as Scenario)} options={[
          { value: 'outlined', label: 'Outlined' }, { value: 'filled', label: 'Filled' },
          { value: 'subtle', label: 'Subtle' }, { value: 'plain', label: 'Plain' },
        ]} />
        <p className="fs__note"><strong>{notes[scenario].title}.</strong> {notes[scenario].why}</p>
      </div>
      <div className="fs__stage" data-scenario={scenario}>
        {scenario === 'outlined' && <OutlinedScenario />}
        {scenario === 'filled' && <FilledScenario />}
        {scenario === 'subtle' && <SubtleScenario />}
        {scenario === 'plain' && <PlainScenario />}
      </div>
    </div>
  )
}
