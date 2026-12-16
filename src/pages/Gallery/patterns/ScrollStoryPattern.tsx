import { ThemeProvider } from '../../../components/ThemeProvider/ThemeProvider'
import { patchboardBrand } from './LandingBrands'
import { useEffect, useId, useRef, useState } from 'react'
import { Link } from '../../../components/Link/Link'
import { LandingNotes } from './LandingMotion'

const chapters = [
  { title: 'Gather the fragments', body: 'Start with the actual notes, sketches, and observations. A story becomes easier to follow when its artifacts are visible.' },
  { title: 'Find their relationship', body: 'Group the things that belong together. Let the composition explain the connection before asking movement to emphasize it.' },
  { title: 'Make the next step clear', body: 'Bring the useful outcome into focus. Visitors can read every chapter and follow every link at their own pace.' },
]

export function ScrollStory() {
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.chapter))
    }, { rootMargin: '-15% 0px -45% 0px', threshold: 0 })
    root.current?.querySelectorAll('[data-chapter]').forEach(element => observer.observe(element))
    return () => observer.disconnect()
  }, [])
  return <div className="bbb-scroll-story" ref={root}>
    <div className="bbb-scroll-story__index">
      <div className="bbb-scroll-story__diagram" data-step={active} aria-hidden="true">
        <span /><span /><span />
      </div>
      <nav aria-label="Story chapters">
        {chapters.map((chapter, index) => <Link key={chapter.title} href={`#${id}-${index}`}
          aria-current={active === index ? 'step' : undefined} onClick={() => setActive(index)}>
          <span className="bbb-landing-label">0{index + 1}</span> {chapter.title}
        </Link>)}
      </nav>
    </div>
    <div className="bbb-scroll-story__chapters">
      {chapters.map((chapter, index) => <section key={chapter.title} data-chapter={index}>
        <span className="bbb-landing-label">Chapter 0{index + 1}</span>
        <h4 id={`${id}-${index}`} tabIndex={-1}>{chapter.title}</h4><p>{chapter.body}</p>
      </section>)}
    </div>
  </div>
}

export function ScrollStoryPattern() {
  return <ThemeProvider brand={patchboardBrand} className="bbb-landing-lab"><ScrollStory />
    <LandingNotes>Use a chapter relationship when sequence helps explain the subject. Ordinary scrolling and anchor links remain in control. Observation updates a supporting diagram; narrow layouts put the diagram above the text, and reduced motion preserves every chapter.</LandingNotes>
  </ThemeProvider>
}
