/** Sample data for the Taskboard reference product. Everything lives in memory and resets on reload. */

export type Priority = 'none' | 'low' | 'medium' | 'high'
export type TaskStatus = 'open' | 'done'
/** Where an open task sits inside its project. Done tasks ignore the stage. */
export type Stage = 'doing' | 'next' | 'later'
export type ProjectStatus = 'on-track' | 'at-risk'

export type Task = {
  id: string
  title: string
  notes: string
  status: TaskStatus
  stage: Stage
  priority: Priority
  /** Null means the task sits in the Inbox with no project. */
  projectId: string | null
  /** Calendar date as YYYY-MM-DD, or null when the task has no date. */
  due: string | null
}

export type Project = {
  id: string
  name: string
  description: string
  status: ProjectStatus
  due: string | null
}

export const priorityLabels: Record<Priority, string> = {
  none: 'No priority',
  low: 'Low',
  medium: 'Medium',
  high: 'High',
}

export const priorityOrder: Priority[] = ['none', 'low', 'medium', 'high']

export const stageLabels: Record<Stage, string> = {
  doing: 'In progress',
  next: 'Next up',
  later: 'Later',
}

export const projectStatusLabels: Record<ProjectStatus, string> = {
  'on-track': 'On track',
  'at-risk': 'At risk',
}

/** Local calendar date as YYYY-MM-DD. */
export function isoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export function addDays(base: Date, days: number): string {
  const next = new Date(base)
  next.setDate(next.getDate() + days)
  return isoDate(next)
}

export function shortDate(due: string): string {
  return new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric' }).format(
    new Date(`${due}T12:00:00`),
  )
}

/** The due label and how urgent it looks. Returns null when there is no date. */
export function dueInfo(due: string | null, today: string): { label: string; tone: 'neutral' | 'accent' | 'warning' } | null {
  if (!due) return null
  if (due < today) return { label: `Overdue · ${shortDate(due)}`, tone: 'warning' }
  if (due === today) return { label: 'Today', tone: 'accent' }
  if (due === addDays(new Date(`${today}T12:00:00`), 1)) return { label: 'Tomorrow', tone: 'neutral' }
  return { label: shortDate(due), tone: 'neutral' }
}

export function seedProjects(now: Date = new Date()): Project[] {
  const d = (offset: number) => addDays(now, offset)
  return [
    { id: 'launch', name: 'Launch', description: 'Get the spring release out the door with the press and partners ready.', status: 'at-risk', due: d(12) },
    { id: 'brand', name: 'Brand', description: 'Refresh the public look and bring the style guide up to date.', status: 'on-track', due: d(20) },
    { id: 'ops', name: 'Operations', description: 'Keep the team’s accounts, certificates, and shared tools running.', status: 'on-track', due: null },
  ]
}

export function seedTasks(now: Date = new Date()): Task[] {
  const d = (offset: number) => addDays(now, offset)
  return [
    { id: 't1', title: 'Send the press kit to partners', notes: 'Use the March template and attach the new logo.', status: 'open', stage: 'doing', priority: 'high', projectId: 'launch', due: d(-2) },
    { id: 't2', title: 'Confirm the launch date with the venue', notes: '', status: 'open', stage: 'doing', priority: 'high', projectId: 'launch', due: d(0) },
    { id: 't3', title: 'Review the pricing table copy', notes: 'Check the annual discount wording.', status: 'open', stage: 'next', priority: 'medium', projectId: 'launch', due: d(0) },
    { id: 't4', title: 'Pick three photos for the homepage', notes: '', status: 'open', stage: 'next', priority: 'low', projectId: 'brand', due: d(1) },
    { id: 't5', title: 'Update the color palette in the style guide', notes: 'Coordinate with design before publishing.', status: 'open', stage: 'later', priority: 'medium', projectId: 'brand', due: d(4) },
    { id: 't6', title: 'Renew the domain certificate', notes: '', status: 'open', stage: 'doing', priority: 'high', projectId: 'ops', due: d(-1) },
    { id: 't7', title: 'Write the onboarding checklist', notes: '', status: 'open', stage: 'later', priority: 'none', projectId: null, due: null },
    { id: 't8', title: 'Book the team offsite', notes: 'Two nights, near the airport.', status: 'open', stage: 'later', priority: 'low', projectId: 'ops', due: d(9) },
    { id: 't9', title: 'Draft the launch announcement', notes: '', status: 'done', stage: 'later', priority: 'medium', projectId: 'launch', due: d(-3) },
    { id: 't10', title: 'Choose the typeface for headings', notes: '', status: 'done', stage: 'later', priority: 'low', projectId: 'brand', due: null },
    { id: 't11', title: 'Set up the shared inbox', notes: '', status: 'open', stage: 'next', priority: 'none', projectId: null, due: null },
  ]
}
