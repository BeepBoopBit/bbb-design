import { useId, useRef, useState } from 'react'
import { ThemeProvider } from '../../../components/ThemeProvider/ThemeProvider'
import { Button } from '../../../components/Button/Button'
import { Badge } from '../../../components/Badge/Badge'
import { BrandLogo } from '../../../components/BrandLogo/BrandLogo'
import { Textarea } from '../../../components/Textarea/Textarea'
import { Link } from '../../../components/Link/Link'
import { Collapsible } from '../../../components/Collapsible/Collapsible'
import { SegmentedControl } from '../../../components/SegmentedControl/SegmentedControl'
import { Entrance, LandingNotes } from './LandingMotion'
import { patchboardBrand } from './LandingBrands'

const initialNotes = '- Added a quieter reading view\n- Fixed the wandering sidebar\n- Made room for longer project names'
function readEntries(notes: string) {
  return notes.split(/\r?\n/).map(line => line.replace(/^\s*[-*•]\s*/, '').trim()).filter(Boolean)
}

export function MakerLandingPage({ intensity = 'subtle', headingLevel = 1 }: {
  intensity?: 'subtle' | 'strong'
  headingLevel?: 1 | 2
}) {
  const id = useId()
  const Heading = `h${headingLevel}` as const
  const SectionHeading = headingLevel === 1 ? 'h2' : 'h3'
  const LogHeading = headingLevel === 1 ? 'h3' : 'h4'
  const notesRef = useRef<HTMLTextAreaElement>(null)
  const [notes, setNotes] = useState(initialNotes)
  const [entries, setEntries] = useState(() => readEntries(initialNotes))
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [revision, setRevision] = useState(0)
  function buildLog() {
    const next = readEntries(notes)
    if (!next.length) {
      setError('Add at least one update, with each update on its own line.')
      notesRef.current?.focus()
      return
    }
    setError('')
    setEntries(next)
    setRevision(value => value + 1)
    setMessage(`${next.length} ${next.length === 1 ? 'update is' : 'updates are'} ready in your local log.`)
  }
  return <ThemeProvider brand={patchboardBrand} className="bbb-landing-page">
    <section className="bbb-maker" data-intensity={intensity} aria-label="Patchboard landing page">
      <header className="bbb-maker__header" id={`${id}-top`}>
        <Link variant="quiet" className="bbb-maker__wordmark" href={`#${id}-top`} aria-label="Patchboard home"><BrandLogo decorative /></Link>
        <nav aria-label="Patchboard navigation"><Link href={`#${id}-how`}>How it works</Link><Link href={`#${id}-demo`}>Make a little log <span aria-hidden="true">↗</span></Link></nav>
      </header>
      <div className="bbb-maker__composition">
        <Entrance className="bbb-maker__intro">
          <p className="bbb-landing-label bbb-maker__eyebrow">For the things you ship.</p>
          <Heading className="bbb-maker__title">Release notes.<span>Ready to read.</span></Heading>
          <p className="bbb-maker__description">A small place for what changed.<br />Write a few updates. Leave with a clearer record.</p>
        </Entrance>
        <section className="bbb-maker__workspace" aria-labelledby={`${id}-demo`}>
          <header className="bbb-maker__workspace-header">
            <SectionHeading id={`${id}-demo`} tabIndex={-1}>Make a little log</SectionHeading>
            <Badge dot>Local preview</Badge>
          </header>
          <div className="bbb-maker__workbench">
            <form className="bbb-maker__source" onSubmit={event => { event.preventDefault(); buildLog() }} noValidate>
              <Textarea ref={notesRef} label="Release notes" rows={6} value={notes}
                onChange={event => { setNotes(event.target.value); setMessage(''); if (error) setError('') }} error={error || undefined}
                hint="One update per line. Blank lines and bullet markers are cleaned up." />
              <div className="bbb-maker__actions"><Button type="submit">Build my log <span aria-hidden="true">↗</span></Button>
                <Button variant="ghost" onPress={() => { setNotes(initialNotes); setEntries(readEntries(initialNotes)); setError(''); setRevision(value => value + 1); setMessage('Example notes restored.') }}>Load example</Button></div>
              <p className="bbb-maker__feedback" role="status">{message}</p>
            </form>
            <section className="bbb-maker__log" role="region" aria-label="Local project log">
              <header className="bbb-maker__log-heading"><LogHeading>The small wins</LogHeading><span className="bbb-landing-label">{entries.length} {entries.length === 1 ? 'update' : 'updates'}</span></header>
              <ol className="bbb-maker__entries" key={revision} data-updated={revision > 0 || undefined}>
                {entries.map((entry, index) => <li key={`${index}-${entry}`}><span className="bbb-maker__entry-index bbb-landing-label" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span><p>{entry}</p></li>)}
              </ol>
            </section>
          </div>
          <p className="bbb-maker__local-note">Your notes stay in this page. Nothing is uploaded or published.</p>
        </section>
      </div>
      <section className="bbb-maker__how" aria-labelledby={`${id}-how`}>
        <SectionHeading id={`${id}-how`} tabIndex={-1}>A record of making.<br />Then, back to making.</SectionHeading>
        <div><p>One line becomes one entry. Keep the fixes, the experiments, and the little improvements together, without setting up another account.</p>
          <Collapsible label="What happens to my notes?"><p>This example runs entirely in this page. Your notes stay in this browser session and disappear when you reload. There is no account, upload, or publishing connection.</p></Collapsible>
        </div>
      </section>
      <footer className="bbb-maker__footer"><span>patchboard / keep a little record.</span><Link href={`#${id}-top`}>Back to the beginning ↑</Link></footer>
    </section>
  </ThemeProvider>
}

export function MakerLandingPattern() {
  const [intensity, setIntensity] = useState<'subtle' | 'strong'>('subtle')
  return <div className="bbb-landing-example">
    <SegmentedControl label="Gaming and hacker influence" value={intensity} onChange={value => setIntensity(value as 'subtle' | 'strong')}
      options={[{ value: 'subtle', label: 'A hint of both' }, { value: 'strong', label: 'Stronger influence' }]} />
    <MakerLandingPage intensity={intensity} headingLevel={2} />
    <LandingNotes>Fictional product, functional local example. One source-to-result work surface carries the page; the log is not repeated as a decorative snapshot. The quieter version introduces the task above it. The stronger version compresses the introduction into a side column and gives the working surface most of the opening. BBB’s BrandLogo, fields, actions, links, and feedback retain their native styling and main palette. Building gives the changed output a short emphasis; reduced motion shows it immediately.</LandingNotes>
  </div>
}
