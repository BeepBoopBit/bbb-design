/**
 * Navigation in context: each navigation pattern inside a complete layout,
 * because navigation is about where you are and how you move.
 */
import { useState } from 'react'
import { SegmentedControl } from '../../../components/SegmentedControl/SegmentedControl'
import { AppShell } from '../../../components/AppShell/AppShell'
import { SidebarNavigation } from '../../../components/SidebarNavigation/SidebarNavigation'
import { Breadcrumbs } from '../../../components/Breadcrumbs/Breadcrumbs'
import { PageHeader } from '../../../components/PageHeader/PageHeader'
import { Tabs } from '../../../components/Tabs/Tabs'
import { Pagination } from '../../../components/Pagination/Pagination'
import { TaskRow } from '../../../components/TaskRow/TaskRow'
import { Button } from '../../../components/Button/Button'
import { Icon } from '../../../components/Icon/Icon'
import { Avatar } from '../../../components/Avatar/Avatar'
import { AvatarGroup } from '../../../components/AvatarGroup/AvatarGroup'
import { BrandLogo } from '../../../components/BrandLogo/BrandLogo'
import { NavigationMenu } from '../../../components/NavigationMenu/NavigationMenu'
import { Link } from '../../../components/Link/Link'
import { TreeView } from '../../../components/TreeView/TreeView'
import { Toolbar } from '../../../components/Toolbar/Toolbar'
import { Stepper } from '../../../components/Stepper/Stepper'
import { TextField } from '../../../components/TextField/TextField'
import { Select } from '../../../components/Select/Select'
import { RadioGroup } from '../../../components/RadioGroup/RadioGroup'
import { Accordion } from '../../../components/Accordion/Accordion'
import { Collapsible } from '../../../components/Collapsible/Collapsible'
import { SearchField } from '../../../components/SearchField/SearchField'
import { Badge } from '../../../components/Badge/Badge'
import './NavigationScenarios.css'

type Scenario = 'app' | 'site' | 'files' | 'wizard' | 'help'

const notes: Record<Scenario, { title: string; why: string }> = {
  app: { title: 'App · sidebar, breadcrumbs, tabs, pagination', why: 'The sidebar answers "where can I go", breadcrumbs "where am I", tabs switch sections of this page, pagination moves through its list.' },
  site: { title: 'Website · navigation menu', why: 'Marketing and docs sites group many destinations under a few top-level menus, with descriptions to help people choose.' },
  files: { title: 'Files · tree view and toolbar', why: 'Hierarchies get a tree with arrow-key navigation; the open item gets a toolbar for its actions.' },
  wizard: { title: 'Setup · stepper', why: 'A sequence with a clear end: the stepper shows progress, the buttons move through it.' },
  help: { title: 'Help center · topics and accordion', why: 'A short list of topics on the side; answers collapse so the page stays scannable.' },
}

/* ----------------------------------------------------------------- app */

const appTasks = [
  { id: 'a', title: 'Finalize homepage hero copy', meta: ['Design', 'Today'], p: 1, who: 'Alex Rivera' },
  { id: 'b', title: 'Review pull request: pricing page', meta: ['Build', 'Today'], p: 2, who: 'Jonas Berg' },
  { id: 'c', title: 'QA on mobile breakpoints', meta: ['Build', 'Sun'], p: 3, who: 'Maya Chen' },
  { id: 'd', title: 'Set up analytics dashboards', meta: ['Launch', 'Tue'], p: 3, who: 'Jonas Berg' },
]

function AppScenario() {
  const [view, setView] = useState('web')
  const [page, setPage] = useState(1)
  const list = (
    <div className="ns-list">
      {appTasks.map((t) => (
        <TaskRow key={t.id} title={t.title} color={`var(--bbb-color-priority-${t.p})`} completed={false} onCompletedChange={() => {}}
          meta={<>{t.meta.map((m) => <span key={m}>{m}</span>)}</>} trailing={<Avatar name={t.who} size="sm" />} />
      ))}
      <Pagination page={page} pageSize={4} totalItems={26} onPageChange={setPage} />
    </div>
  )
  return (
    <div className="ns-frame ns-frame--app">
      <AppShell
        label="Workspace app example" contentLabel="Website relaunch" navigationLabel="Workspace" openNavigationLabel="Open navigation"
        contentWidth="wide"
        sidebarHeader={<div className="ns-workspace"><span className="ns-workspace__mark">A</span><span>Acme</span><Icon name="chevrons-up-down" /></div>}
        sidebar={({ compact, onNavigate }) => (
          <>
            <SidebarNavigation label="Workspace" compact={compact} currentId={view} onNavigate={(id) => { setView(id); onNavigate() }}
              groups={[
                { id: 'main', items: [
                  { id: 'inbox', label: 'Inbox', icon: 'inbox', href: '#inbox', badge: '4' },
                  { id: 'my', label: 'My tasks', icon: 'circle-check', href: '#my' },
                  { id: 'calendar', label: 'Calendar', icon: 'calendar', href: '#calendar' },
                ] },
                { id: 'projects', label: 'Projects', items: [
                  { id: 'web', label: 'Website relaunch', icon: 'folder', href: '#web', badge: '26' },
                  { id: 'q1', label: 'Q1 planning', icon: 'folder', href: '#q1', badge: '9' },
                  { id: 'brand', label: 'Brand refresh', icon: 'folder', href: '#brand' },
                ] },
              ]} />
          </>
        )}
        sidebarFooter={<div className="ns-user"><Avatar name="Alex Rivera" size="sm" /><span>Alex Rivera</span><Icon name="settings" /></div>}
        toolbar={<>
          <Button variant="ghost" size="sm" iconOnly aria-label="Search"><Icon name="search" /></Button>
          <Button variant="ghost" size="sm" iconOnly aria-label="Notifications"><Icon name="bell" /></Button>
        </>}
      >
        <Breadcrumbs items={[{ id: 'ws', label: 'Acme', href: '#acme' }, { id: 'projects', label: 'Projects', href: '#projects' }, { id: 'web', label: 'Website relaunch' }]} />
        <PageHeader title="Website relaunch" headingLevel={4}
          description="Ship the new marketing site before the January campaign."
          actions={<><AvatarGroup label="Project members" size="sm" members={[{ id: 'a', name: 'Alex Rivera' }, { id: 'm', name: 'Maya Chen' }, { id: 'j', name: 'Jonas Berg' }]} /><Button><Icon name="plus" />New task</Button></>} />
        <Tabs label="Project sections" items={[
          { id: 'tasks', label: 'Tasks', count: 26, content: list },
          { id: 'activity', label: 'Activity', count: 3, content: <p className="ns-muted">Maya commented on "Finalize homepage hero copy".</p> },
          { id: 'files', label: 'Files', content: <p className="ns-muted">Brand assets, copy docs and exports live here.</p> },
          { id: 'settings', label: 'Settings', content: <p className="ns-muted">Members, visibility and integrations.</p> },
        ]} />
      </AppShell>
    </div>
  )
}

/* ---------------------------------------------------------------- site */

function SiteScenario() {
  return (
    <div className="ns-frame ns-site">
      <header className="ns-site__header">
        <BrandLogo />
        <NavigationMenu label="Site" currentId="product" items={[
          { id: 'product', label: 'Product', groups: [
            { label: 'Plan', links: [
              { id: 'tasks', label: 'Tasks', href: '#tasks', description: 'Capture, sort and finish work.' },
              { id: 'calendar', label: 'Calendar', href: '#calendar', description: 'Time-block your day.' },
            ] },
            { label: 'Share', links: [
              { id: 'projects', label: 'Projects', href: '#projects', description: 'Work together in one place.' },
              { id: 'reports', label: 'Reports', href: '#reports', description: 'See progress at a glance.' },
            ] },
          ] },
          { id: 'solutions', label: 'Solutions', groups: [
            { label: 'Teams', links: [
              { id: 'design', label: 'Design teams', href: '#design', description: 'From brief to launch.' },
              { id: 'eng', label: 'Engineering', href: '#eng', description: 'Sprints without the ceremony.' },
            ] },
          ] },
          { id: 'pricing', label: 'Pricing', href: '#pricing' },
          { id: 'docs', label: 'Docs', href: '#docs' },
        ]} />
        <div className="ns-site__actions">
          <Link href="#signin" variant="quiet">Sign in</Link>
          <Button size="sm">Get started</Button>
        </div>
      </header>
      <section className="ns-hero">
        <Badge>New · Calendar view</Badge>
        <h4 className="ns-hero__title">Plan the week ahead,<br />then actually do it.</h4>
        <p className="ns-hero__lede">Tasks, calendar and projects in one calm place. Open "Product" above to see the navigation menu.</p>
        <div className="ns-hero__actions"><Button>Start for free</Button><Button variant="secondary">Book a demo</Button></div>
      </section>
    </div>
  )
}

/* --------------------------------------------------------------- files */

const docs: Record<string, { title: string; body: string }> = {
  brief: { title: 'Creative brief', body: 'A calmer homepage with one clear next step. Lead with the outcome, support it with three proofs, end with a single call to action.' },
  hero: { title: 'Hero copy v3', body: 'Plan the week ahead, then actually do it.\n\nTasks, calendar and projects in one calm place.' },
  notes: { title: 'Meeting notes', body: 'Decisions: ship the new hero, keep pricing as is. Next: QA mobile breakpoints by Friday.' },
}

function FilesScenario() {
  const [selected, setSelected] = useState('hero')
  const doc = docs[selected] ?? docs.hero
  return (
    <div className="ns-frame ns-files">
      <aside className="ns-files__tree">
        <p className="ns-label">Website relaunch</p>
        <TreeView label="Project files" selectedId={selected} onSelectionChange={setSelected} defaultExpandedIds={['copy', 'planning']} items={[
          { id: 'copy', label: 'Copy', children: [{ id: 'brief', label: 'Creative brief' }, { id: 'hero', label: 'Hero copy v3' }] },
          { id: 'planning', label: 'Planning', children: [{ id: 'notes', label: 'Meeting notes' }, { id: 'archive', label: 'Archive', disabled: true }] },
          { id: 'assets', label: 'Assets', children: [{ id: 'logos', label: 'Logos' }] },
        ]} />
      </aside>
      <main className="ns-files__doc">
        <Toolbar label="Document actions" overflowActions={[{ id: 'duplicate', label: 'Duplicate' }, { id: 'move', label: 'Move to…' }]} onOverflowAction={() => {}}>
          <Button size="sm" variant="ghost"><Icon name="pencil" />Edit</Button>
          <Button size="sm" variant="ghost"><Icon name="user-round" />Share</Button>
          <Button size="sm" variant="ghost"><Icon name="copy" />Copy link</Button>
        </Toolbar>
        <Breadcrumbs items={[{ id: 'p', label: 'Website relaunch', href: '#p' }, { id: 'f', label: selected === 'notes' ? 'Planning' : 'Copy', href: '#f' }, { id: 'd', label: doc.title }]} />
        <h4 className="ns-doc__title">{doc.title}</h4>
        <p className="ns-doc__body">{doc.body}</p>
      </main>
    </div>
  )
}

/* -------------------------------------------------------------- wizard */

const steps = ['Account', 'Workspace', 'Invite', 'Done']

function WizardScenario() {
  const [step, setStep] = useState(1)
  return (
    <div className="ns-frame ns-wizard">
      <div className="ns-wizard__card">
        <Stepper label="Workspace setup" steps={steps} currentStep={step} />
        <div className="ns-wizard__body">
          {step === 0 && <>
            <h4 className="ns-doc__title">Create your account</h4>
            <TextField label="Full name" defaultValue="Alex Rivera" />
            <TextField label="Work email" type="email" defaultValue="alex@acme.com" />
          </>}
          {step === 1 && <>
            <h4 className="ns-doc__title">Set up your workspace</h4>
            <TextField label="Workspace name" defaultValue="Acme" hint="You can change this later." />
            <Select label="Team size" defaultValue="small" options={[{ id: 'solo', label: 'Just me' }, { id: 'small', label: '2–10 people' }, { id: 'mid', label: '11–50 people' }]} />
          </>}
          {step === 2 && <>
            <h4 className="ns-doc__title">Invite your team</h4>
            <TextField label="Email addresses" placeholder="maya@acme.com, jonas@acme.com" />
            <RadioGroup label="Default role" defaultValue="member" options={[{ value: 'member', label: 'Member' }, { value: 'admin', label: 'Admin' }]} />
          </>}
          {step === 3 && <>
            <h4 className="ns-doc__title">You're all set</h4>
            <p className="ns-muted">Your workspace is ready. Start with a project or import tasks from another app.</p>
          </>}
        </div>
        <footer className="ns-wizard__footer">
          <Button variant="ghost" disabled={step === 0} onPress={() => setStep((s) => s - 1)}><Icon name="arrow-left" />Back</Button>
          {step < steps.length - 1
            ? <Button onPress={() => setStep((s) => s + 1)}>Continue<Icon name="arrow-right" /></Button>
            : <Button onPress={() => setStep(0)}>Open workspace</Button>}
        </footer>
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------- help */

function HelpScenario() {
  const [topic, setTopic] = useState('start')
  return (
    <div className="ns-frame ns-help">
      <aside className="ns-help__nav">
        <p className="ns-label">Help center</p>
        <SidebarNavigation label="Help topics" currentId={topic} onNavigate={setTopic} groups={[{ id: 'topics', items: [
          { id: 'start', label: 'Getting started', icon: 'sparkles', href: '#start' },
          { id: 'tasks', label: 'Tasks & projects', icon: 'circle-check', href: '#tasks' },
          { id: 'calendar', label: 'Calendar', icon: 'calendar', href: '#calendar' },
          { id: 'billing', label: 'Billing', icon: 'wallet', href: '#billing' },
        ] }]} />
      </aside>
      <main className="ns-help__main">
        <SearchField label="Search help" placeholder="Search for answers" />
        <h4 className="ns-doc__title">Getting started</h4>
        <Accordion defaultExpandedKeys={['first']} items={[
          { id: 'first', title: 'How do I create my first project?', content: <p>Choose New project in the sidebar, give it a name, and invite anyone who should see it.</p> },
          { id: 'import', title: 'Can I import tasks from another app?', content: <p>Yes. Go to Settings → Import and choose a CSV file or a supported app.</p> },
          { id: 'shortcuts', title: 'Which keyboard shortcuts should I learn first?', content: <p>Q to add a task, ⌘K to search, and M to hide the sidebar.</p> },
        ]} />
        <Collapsible label="Still need help?">
          <p className="ns-muted">Write to support@acme.com. We reply within a day.</p>
        </Collapsible>
      </main>
    </div>
  )
}

export function NavigationScenariosPreview() {
  const [scenario, setScenario] = useState<Scenario>('app')
  return (
    <div className="ns">
      <div className="ns__head">
        <SegmentedControl label="Layout" value={scenario} onChange={(v) => setScenario(v as Scenario)} options={[
          { value: 'app', label: 'App' }, { value: 'site', label: 'Website' }, { value: 'files', label: 'Files' },
          { value: 'wizard', label: 'Setup' }, { value: 'help', label: 'Help center' },
        ]} />
        <p className="ns__note"><strong>{notes[scenario].title}.</strong> {notes[scenario].why}</p>
      </div>
      {scenario === 'app' && <AppScenario />}
      {scenario === 'site' && <SiteScenario />}
      {scenario === 'files' && <FilesScenario />}
      {scenario === 'wizard' && <WizardScenario />}
      {scenario === 'help' && <HelpScenario />}
    </div>
  )
}
