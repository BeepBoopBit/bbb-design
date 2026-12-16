import type { ReactNode } from 'react'
import { Checkbox } from '../Checkbox/Checkbox'
import './TaskRow.css'

/**
 * A task in a list: a completion checkbox, the title, and a quiet line of metadata
 * (project, date, labels). Rows are separated by rules, not cards, so a long list stays calm.
 */
export type TaskRowProps = {
  title: string
  /** Shows the completion checkbox when provided. */
  completed?: boolean
  onCompletedChange?: (completed: boolean) => void
  /** Makes the title a button that opens the task. */
  onOpen?: () => void
  /** Short metadata shown under the title, such as project, date, and labels. */
  meta?: ReactNode
  /** Right-aligned content, such as a priority flag or a date chip. */
  trailing?: ReactNode
  selected?: boolean
  disabled?: boolean
  className?: string
}

export function TaskRow({
  title,
  completed = false,
  onCompletedChange,
  onOpen,
  meta,
  trailing,
  selected = false,
  disabled = false,
  className = '',
}: TaskRowProps) {
  return (
    <div
      className={`bbb-task-row ${className}`.trim()}
      data-completed={completed || undefined}
      data-selected={selected || undefined}
    >
      {onCompletedChange && (
        <Checkbox
          className="bbb-task-row__check"
          label={`Complete ${title}`}
          hideLabel
          isSelected={completed}
          onChange={onCompletedChange}
          disabled={disabled}
        />
      )}
      <div className="bbb-task-row__body">
        <span className="bbb-task-row__title">
          {onOpen ? (
            <button type="button" className="bbb-task-row__open" onClick={onOpen} disabled={disabled}>
              {title}
            </button>
          ) : (
            title
          )}
        </span>
        {meta && <span className="bbb-task-row__meta">{meta}</span>}
      </div>
      {trailing && <span className="bbb-task-row__trailing">{trailing}</span>}
    </div>
  )
}
