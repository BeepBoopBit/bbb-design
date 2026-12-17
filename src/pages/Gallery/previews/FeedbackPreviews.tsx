import { useEffect, useState } from 'react'
import { Alert } from '../../../components/Alert/Alert'
import type { AlertTone } from '../../../components/Alert/Alert'
import { Button } from '../../../components/Button/Button'
import { Progress } from '../../../components/Progress/Progress'
import { Skeleton } from '../../../components/Skeleton/Skeleton'
import { Avatar } from '../../../components/Avatar/Avatar'
import { ToastRegion } from '../../../components/Toast/ToastRegion'
import { createToastQueue } from '../../../components/Toast/toastQueue'
import './Previews.css'

const alerts: Record<AlertTone, { title: string; message: string }> = {
  info: { title: 'A little heads-up', message: 'Your changes are visible only to you.' },
  success: { title: 'Everything is saved', message: 'You’re ready for the next step.' },
  warning: { title: 'Almost at the limit', message: 'Make a little space before adding more.' },
  danger: { title: 'We couldn’t save that', message: 'Check your connection and try again.' },
}

export function AlertPreview() {
  const [shown, setShown] = useState<{ id: number; tone: AlertTone }[]>([{ id: 0, tone: 'info' }])
  const [next, setNext] = useState(1)
  const show = (tone: AlertTone) => {
    setShown(list => [{ id: next, tone }, ...list.filter(a => a.tone !== tone)])
    setNext(n => n + 1)
  }
  const dismiss = (id: number) => setShown(list => list.filter(a => a.id !== id))
  return (
    <div className="alert-preview">
      <div className="alert-preview__triggers" role="group" aria-label="Show an alert">
        <Button size="sm" variant="secondary" onPress={() => show('info')}>Show info</Button>
        <Button size="sm" variant="secondary" onPress={() => show('success')}>Show success</Button>
        <Button size="sm" variant="secondary" onPress={() => show('warning')}>Show warning</Button>
        <Button size="sm" variant="secondary" onPress={() => show('danger')}>Show error</Button>
        {shown.length > 1 && <Button size="sm" variant="ghost" onPress={() => setShown([])}>Clear all</Button>}
      </div>
      <div className="alert-preview__page">
        <p className="alert-preview__heading">Billing details</p>
        <div className="alert-preview__messages">
          {shown.map(a => (
            <Alert key={a.id} tone={a.tone} title={alerts[a.tone].title} onDismiss={() => dismiss(a.id)}
              actions={a.tone === 'danger' ? <Button size="sm" variant="secondary" onPress={() => show('success')}>Try again</Button> : undefined}>
              {alerts[a.tone].message}
            </Alert>
          ))}
          {!shown.length && <p className="preview-note">No messages. Use the buttons above to show one.</p>}
        </div>
        <div className="alert-preview__fake" aria-hidden="true"><span /><span /><span /></div>
      </div>
    </div>
  )
}

export function ToastPreview() {
  const [queue] = useState(createToastQueue)
  const [restored, setRestored] = useState(false)
  useEffect(() => () => queue.clear(), [queue])
  return (
    <div className="preview-stack">
      <ToastRegion queue={queue} />
      <Button
        variant="secondary"
        onPress={() =>
          queue.add({
            title: 'Changes saved',
            description: 'Everything is right where you left it.',
          })
        }
      >
        Show notification
      </Button>
      <Button variant="secondary" onPress={() => {
        setRestored(false)
        const key = queue.add({
          title: 'Item archived',
          description: 'You can restore it with Undo.',
          action: {
            label: 'Undo',
            onPress: () => {
              setRestored(true)
              queue.close(key)
            },
          },
        })
      }}>Try Undo notification</Button>
      {restored && <p className="preview-note" role="status">Item restored.</p>}
      <p className="preview-note">A small confirmation. Dismiss when you’re ready.</p>
    </div>
  )
}

export function ProgressPreview() {
  const [value, setValue] = useState(40)
  return (
    <div className="field-preview">
      <Progress label="Upload progress" value={value} />
      <Progress label="Preparing your files" />
      <div className="preview-row">
        <Button
          size="sm"
          variant="secondary"
          disabled={value === 100}
          onPress={() => setValue(previous => Math.min(100, previous + 20))}
        >
          Advance
        </Button>
        <Button size="sm" variant="ghost" onPress={() => setValue(0)}>
          Reset
        </Button>
      </div>
      <p className="preview-note" role="status">
        {value === 100 ? 'Upload complete.' : `${value}% uploaded.`}
      </p>
    </div>
  )
}

export function SkeletonPreview() {
  const [loading, setLoading] = useState(true)
  // Behave like a real request: placeholders while loading, then the content.
  useEffect(() => {
    if (!loading) return
    const timer = setTimeout(() => setLoading(false), 2200)
    return () => clearTimeout(timer)
  }, [loading])
  return (
    <div className="field-preview">
      <div
        role="group"
        aria-busy={loading}
        aria-label="Profile preview"
        className="preview-skeleton-profile"
      >
        {loading ? (
          <>
            <Skeleton variant="avatar" />
            <div className="preview-skeleton-lines">
              <Skeleton variant="title" short />
              <Skeleton />
              <Skeleton short />
            </div>
          </>
        ) : (
          <>
            <Avatar name="Alex Morgan" size="lg" />
            <div className="preview-loaded-profile">
              <strong>Alex Morgan</strong>
              <span>A little more space for your next idea.</span>
            </div>
          </>
        )}
      </div>
      <Button variant="secondary" size="sm" disabled={loading} onPress={() => setLoading(true)}>
        {loading ? 'Loading…' : 'Reload profile'}
      </Button>
      <p className="preview-note" role="status">
        {loading ? 'Loading profile…' : 'Profile loaded.'}
      </p>
    </div>
  )
}
