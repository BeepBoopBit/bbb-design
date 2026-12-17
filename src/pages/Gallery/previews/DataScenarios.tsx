/**
 * Data display in context: the same pieces (task rows, tables, cards, lists, media)
 * arranged the way real screens use them.
 */
import { useEffect, useMemo, useState } from 'react'
import { SegmentedControl } from '../../../components/SegmentedControl/SegmentedControl'
import { TaskRow, TaskRowMeta } from '../../../components/TaskRow/TaskRow'
import { Table } from '../../../components/Table/Table'
import type { TableSort } from '../../../components/Table/Table'
import { BulkActionBar } from '../../../components/BulkActionBar/BulkActionBar'
import { Card } from '../../../components/Card/Card'
import { DescriptionList } from '../../../components/DescriptionList/DescriptionList'
import { ListRow } from '../../../components/ListRow/ListRow'
import { Badge } from '../../../components/Badge/Badge'
import { Avatar } from '../../../components/Avatar/Avatar'
import { AvatarGroup } from '../../../components/AvatarGroup/AvatarGroup'
import { Progress } from '../../../components/Progress/Progress'
import { CodeBlock } from '../../../components/CodeBlock/CodeBlock'
import { FileUpload } from '../../../components/FileUpload/FileUpload'
import type { UploadFile } from '../../../components/FileUpload/FileUpload'
import { MediaPreview } from '../../../components/MediaPreview/MediaPreview'
import { Alert } from '../../../components/Alert/Alert'
import { Button } from '../../../components/Button/Button'
import { Icon } from '../../../components/Icon/Icon'
import './DataScenarios.css'

type Scenario = 'today' | 'table' | 'details' | 'files'

const notes: Record<Scenario, { title: string; why: string }> = {
  today: { title: 'Today · task rows', why: 'Each task is a card: priority-colored checkbox, a notes preview, metadata with meaning (red when overdue), and actions on hover.' },
  table: { title: 'Projects · table', why: 'Compare many items across the same columns. Sort, select, and act on several at once with the bulk-action bar.' },
  details: { title: 'Project · details', why: 'One item, many facts: cards group related information, description lists pair labels with values, rows list activity.' },
  files: { title: 'Files · upload and media', why: 'Drop or browse to add files with progress and recovery; images open in a larger view.' },
}

/* ------------------------------------------------------------------ today */

type Task = {
  id: string; title: string; p: 1 | 2 | 3 | 4; notes?: string; due?: { label: string; tone?: 'danger' | 'success' | 'accent' }
  time?: string; repeat?: boolean; subtasks?: string; comments?: number; files?: number; labels?: { name: string; color: string }[]
  project?: { name: string; color: string }; who?: string[]; evening?: boolean; done?: boolean
}
const web = { name: 'Website relaunch', color: 'oklch(0.6 0.17 295)' }
const q1 = { name: 'Q1 planning', color: 'oklch(0.62 0.14 230)' }
const home = { name: 'Home', color: 'oklch(0.64 0.14 150)' }
const deepWork = { name: 'deep-work', color: 'oklch(0.55 0.2 268)' }
const errand = { name: 'errand', color: 'oklch(0.66 0.15 55)' }
const call = { name: 'call', color: 'oklch(0.6 0.14 230)' }

const seedTasks: Task[] = [
  { id: 'f1', title: 'Finalize homepage hero copy', p: 1, notes: 'Keep it under 12 words. Test two variants with the team before lunch.', time: '10:00', subtasks: '2/3', comments: 4, files: 2, labels: [deepWork], project: web, who: ['Alex Rivera'] },
  { id: 'f2', title: 'Review pull request: pricing page', p: 2, time: '14:00', comments: 2, project: web, who: ['Jonas Berg'] },
  { id: 'f3', title: 'Reply to Sam about the conference talk', p: 2, labels: [{ name: 'quick-win', color: 'oklch(0.6 0.14 150)' }] },
  { id: 'a1', title: 'Weekly 1:1 with Maya', p: 3, time: '16:30', repeat: true, labels: [call], project: q1 },
  { id: 'a2', title: 'Water the plants', p: 4, repeat: true, project: home, done: true },
  { id: 'e1', title: 'Pick up dry cleaning', p: 4, labels: [errand], project: home, evening: true },
  { id: 'e2', title: 'Read 20 pages of “The Creative Act”', p: 4, repeat: true, project: { name: 'Reading', color: 'oklch(0.64 0.16 15)' }, evening: true },
]

function TaskActions() {
  return <>
    <Button variant="ghost" size="sm" iconOnly aria-label="Edit task"><Icon name="pencil" /></Button>
    <Button variant="ghost" size="sm" iconOnly aria-label="Set date"><Icon name="calendar" /></Button>
    <Button variant="ghost" size="sm" iconOnly aria-label="More actions"><Icon name="ellipsis" /></Button>
  </>
}

function taskMeta(t: Task) {
  return <>
    {t.due && <TaskRowMeta icon="calendar" tone={t.due.tone}>{t.due.label}</TaskRowMeta>}
    {t.time && <TaskRowMeta icon="clock">{t.time}</TaskRowMeta>}
    {t.repeat && <TaskRowMeta icon="repeat">Repeats</TaskRowMeta>}
    {t.subtasks && <TaskRowMeta icon="list-checks">{t.subtasks}</TaskRowMeta>}
    {!!t.comments && <TaskRowMeta icon="message-square">{t.comments}</TaskRowMeta>}
    {!!t.files && <TaskRowMeta icon="paperclip">{t.files}</TaskRowMeta>}
    {t.labels?.map((l) => <TaskRowMeta key={l.name} icon="tag" color={l.color}>{l.name}</TaskRowMeta>)}
  </>
}

function TodayScenario() {
  const [tasks, setTasks] = useState(seedTasks)
  const [selected, setSelected] = useState('f1')
  const [overdue, setOverdue] = useState(true)
  const toggle = (id: string, done: boolean) => setTasks((ts) => ts.map((t) => (t.id === id ? { ...t, done } : t)))
  const row = (t: Task, rank?: number) => (
    <TaskRow key={t.id} title={t.title} rank={rank} color={`var(--bbb-color-priority-${t.p})`} completed={!!t.done}
      onCompletedChange={(d) => toggle(t.id, d)} onOpen={() => setSelected(t.id)} selected={selected === t.id}
      description={t.notes} meta={t.done ? undefined : taskMeta(t)} actions={<TaskActions />}
      trailing={<>
        {t.who && <Avatar name={t.who[0]} size="sm" />}
        {t.project && !t.done && <TaskRowMeta dot color={t.project.color}><span className="ds-project">{t.project.name}</span></TaskRowMeta>}
      </>} />
  )
  const open = tasks.filter((t) => !t.done)
  const focus = open.filter((t) => !t.evening).slice(0, 3)
  const also = tasks.filter((t) => !t.evening && !focus.includes(t))
  const evening = tasks.filter((t) => t.evening)
  const done = tasks.filter((t) => t.done).length
  return (
    <div className="ds-page">
      <header className="ds-page__header">
        <p className="ds-eyebrow">Thursday, December 17</p>
        <h4 className="ds-title">Today</h4>
        <div className="ds-strip">
          <span className="ds-strip__bar"><span style={{ width: `${(done / tasks.length) * 100}%` }} /></span>
          <span><strong>{done} of {tasks.length}</strong> done</span>
          <span className="ds-strip__spacer" />
          <TaskRowMeta icon="moon">{evening.filter((t) => !t.done).length} for tonight</TaskRowMeta>
        </div>
      </header>
      {overdue && (
        <Alert tone="warning" title="Submit expense report is overdue" onDismiss={() => setOverdue(false)}
          actions={<Button size="sm" variant="secondary" onPress={() => setOverdue(false)}>Move to today</Button>}>
          It was due 2 days ago.
        </Alert>
      )}
      <section className="ds-section"><h5>Focus <span>your three for today</span></h5>{focus.map((t, i) => row(t, i + 1))}</section>
      <section className="ds-section"><h5>Also today</h5>{also.map((t) => row(t))}</section>
      <section className="ds-section"><h5><Icon name="moon" />This evening</h5>{evening.map((t) => row(t))}</section>
    </div>
  )
}

/* ------------------------------------------------------------------ table */

type Project = { id: string; name: string; color: string; owner: string; status: 'On track' | 'At risk' | 'Done'; progress: number; due: string; dueSort: number; members: string[] }
const projects: Project[] = [
  { id: 'web', name: 'Website relaunch', color: web.color, owner: 'Alex Rivera', status: 'On track', progress: 62, due: 'Jan 15', dueSort: 15, members: ['Alex Rivera', 'Maya Chen', 'Jonas Berg'] },
  { id: 'q1', name: 'Q1 planning', color: q1.color, owner: 'Maya Chen', status: 'At risk', progress: 35, due: 'Jan 8', dueSort: 8, members: ['Maya Chen', 'Alex Rivera'] },
  { id: 'brand', name: 'Brand refresh', color: 'oklch(0.66 0.15 55)', owner: 'Jonas Berg', status: 'On track', progress: 80, due: 'Feb 2', dueSort: 33, members: ['Jonas Berg', 'Sam Lee', 'Maya Chen', 'Alex Rivera'] },
  { id: 'mobile', name: 'Mobile app beta', color: 'oklch(0.6 0.16 15)', owner: 'Sam Lee', status: 'Done', progress: 100, due: 'Dec 12', dueSort: -5, members: ['Sam Lee'] },
]

function TableScenario() {
  const [sort, setSort] = useState<TableSort>({ column: 'due', direction: 'ascending' })
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const rows = useMemo(() => [...projects].sort((a, b) => {
    const d = sort.column === 'name' ? a.name.localeCompare(b.name) : sort.column === 'progress' ? a.progress - b.progress : a.dueSort - b.dueSort
    return sort.direction === 'ascending' ? d : -d
  }), [sort])
  return (
    <div className="ds-page">
      <header className="ds-page__header ds-page__header--row">
        <div><p className="ds-eyebrow">Acme workspace</p><h4 className="ds-title">Projects</h4></div>
        <Button><Icon name="plus" />New project</Button>
      </header>
      {selected.size > 0 && (
        <BulkActionBar count={selected.size} scope="projects" onClear={() => setSelected(new Set())}>
          <Button size="sm" variant="secondary"><Icon name="star" />Favorite</Button>
          <Button size="sm" variant="secondary">Archive</Button>
        </BulkActionBar>
      )}
      <Table label="Projects" rows={rows} getRowId={(r) => r.id} getRowLabel={(r) => r.name} sort={sort} onSortChange={setSort}
        selection={{ selectedIds: selected, onChange: setSelected }}
        columns={[
          { id: 'name', label: 'Project', rowHeader: true, sortable: true, renderCell: (r) => <span className="ds-cell-name"><span className="ds-dot" style={{ background: r.color }} />{r.name}</span> },
          { id: 'owner', label: 'Owner', renderCell: (r) => <span className="ds-cell-person"><Avatar name={r.owner} size="sm" />{r.owner}</span> },
          { id: 'status', label: 'Status', renderCell: (r) => <Badge dot tone={r.status === 'At risk' ? 'warning' : r.status === 'Done' ? 'success' : 'neutral'}>{r.status}</Badge> },
          { id: 'progress', label: 'Progress', sortable: true, renderCell: (r) => <span className="ds-cell-progress"><span className="ds-meter"><span style={{ width: `${r.progress}%` }} /></span>{r.progress}%</span> },
          { id: 'members', label: 'Team', renderCell: (r) => <AvatarGroup label={`${r.name} team`} size="sm" maxVisible={3} members={r.members.map((m) => ({ id: m, name: m }))} /> },
          { id: 'due', label: 'Due', sortable: true, align: 'end', renderCell: (r) => <span className={r.status === 'At risk' ? 'ds-due-risk' : undefined}>{r.due}</span> },
        ]} />
    </div>
  )
}

/* ---------------------------------------------------------------- details */

function DetailsScenario() {
  return (
    <div className="ds-page">
      <header className="ds-page__header ds-page__header--row">
        <div><p className="ds-eyebrow">Projects</p><h4 className="ds-title"><span className="ds-dot ds-dot--lg" style={{ background: web.color }} />Website relaunch</h4></div>
        <div className="ds-actions"><AvatarGroup label="Members" size="sm" members={[{ id: 'a', name: 'Alex Rivera' }, { id: 'm', name: 'Maya Chen' }, { id: 'j', name: 'Jonas Berg' }]} /><Button variant="secondary">Share</Button></div>
      </header>
      <div className="ds-details">
        <Card title="Overview" description="Ship the new marketing site before the January campaign." headingLevel={4}>
          <div className="ds-card-body">
            <Progress label="Progress · 16 of 26 tasks" value={62} />
            <DescriptionList items={[
              { id: 'owner', label: 'Owner', value: <span className="ds-cell-person"><Avatar name="Alex Rivera" size="sm" />Alex Rivera</span> },
              { id: 'status', label: 'Status', value: <Badge dot tone="success">On track</Badge> },
              { id: 'due', label: 'Target date', value: 'January 15, 2027' },
              { id: 'labels', label: 'Labels', value: <span className="ds-badges"><Badge>marketing</Badge><Badge>launch</Badge></span> },
              { id: 'vis', label: 'Visibility', value: 'Team · everyone at Acme' },
            ]} />
          </div>
        </Card>
        <Card title="Activity" headingLevel={4}>
          <ul className="ds-activity">
            {[['Maya Chen', 'commented on Finalize homepage hero copy', '2h'], ['Jonas Berg', 'completed QA on mobile breakpoints', '5h'], ['Alex Rivera', 'moved Launch email to Launch', 'Yesterday']].map(([who, what, when]) => (
              <li key={what}><ListRow label={who} description={`${what} · ${when}`} leading={<Avatar name={who} size="sm" />} onAction={() => {}} /></li>
            ))}
          </ul>
        </Card>
        <Card title="Embed this project" description="Show live progress in your docs." headingLevel={4} className="ds-span-2">
          <div className="ds-card-body">
            <CodeBlock language="html" code={'<iframe src="https://acme.app/embed/projects/web" width="100%" height="320"></iframe>'} />
          </div>
        </Card>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ files */

const art = (a: string, b: string, shape: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="640" height="420" fill="url(#g)"/>${shape}</svg>`)}`
const images = [
  { id: 'hero', src: art('#e0e7ff', '#a5b4fc', '<circle cx="320" cy="210" r="110" fill="#fff" fill-opacity=".55"/><rect x="200" y="300" width="240" height="24" rx="12" fill="#fff" fill-opacity=".7"/>'), alt: 'Homepage hero concept', caption: 'Hero concept' },
  { id: 'cards', src: art('#fef3c7', '#fca5a5', '<rect x="120" y="120" width="180" height="180" rx="28" fill="#fff" fill-opacity=".6"/><rect x="340" y="120" width="180" height="180" rx="28" fill="#fff" fill-opacity=".4"/>'), alt: 'Feature cards layout', caption: 'Feature cards' },
  { id: 'mobile', src: art('#d1fae5', '#67e8f9', '<rect x="250" y="50" width="140" height="320" rx="28" fill="#fff" fill-opacity=".65"/>'), alt: 'Mobile layout', caption: 'Mobile layout' },
]

function FilesScenario() {
  const [files, setFiles] = useState<UploadFile[]>(() => [
    { id: 'brief', file: new File(['x'.repeat(48000)], 'creative-brief.pdf', { type: 'application/pdf' }), status: 'complete' },
    { id: 'copy', file: new File(['x'.repeat(12000)], 'hero-copy-v3.docx'), status: 'uploading', progress: 40 },
  ])
  useEffect(() => {
    const t = setInterval(() => setFiles((fs) => fs.map((f) => f.status === 'uploading'
      ? { ...f, progress: Math.min(100, (f.progress ?? 0) + 12), status: (f.progress ?? 0) + 12 >= 100 ? 'complete' : 'uploading' } : f)), 600)
    return () => clearInterval(t)
  }, [])
  return (
    <div className="ds-page">
      <header className="ds-page__header"><p className="ds-eyebrow">Website relaunch</p><h4 className="ds-title">Files</h4></header>
      <FileUpload label="Add files" hint="PDF, DOCX or images up to 10 MB." multiple files={files}
        onAdd={(added) => setFiles((fs) => [...fs, ...added.map((file) => ({ id: crypto.randomUUID(), file, status: 'uploading' as const, progress: 0 }))])}
        onRemove={(id) => setFiles((fs) => fs.filter((f) => f.id !== id))} />
      <section className="ds-section"><h5>Images <span>{images.length}</span></h5>
        <div className="ds-gallery">{images.map((i) => <MediaPreview key={i.id} src={i.src} alt={i.alt} caption={i.caption} />)}</div>
      </section>
    </div>
  )
}

export function DataScenariosPreview() {
  const [scenario, setScenario] = useState<Scenario>('today')
  return (
    <div className="ds">
      <div className="ds__head">
        <SegmentedControl label="Layout" value={scenario} onChange={(v) => setScenario(v as Scenario)} options={[
          { value: 'today', label: 'Today' }, { value: 'table', label: 'Projects table' },
          { value: 'details', label: 'Project details' }, { value: 'files', label: 'Files' },
        ]} />
        <p className="ds__note"><strong>{notes[scenario].title}.</strong> {notes[scenario].why}</p>
      </div>
      <div className="ds__stage">
        {scenario === 'today' && <TodayScenario />}
        {scenario === 'table' && <TableScenario />}
        {scenario === 'details' && <DetailsScenario />}
        {scenario === 'files' && <FilesScenario />}
      </div>
    </div>
  )
}
