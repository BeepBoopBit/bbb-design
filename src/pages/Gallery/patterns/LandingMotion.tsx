import { useEffect, useRef } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import './LandingPatterns.css'

/** Content is visible before enhancement and if observation is unavailable. */
export function Entrance({ children, order = 0, className = '' }: {
  children: ReactNode
  order?: number
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const element = ref.current
    if (!element || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return
      element.dataset.entered = 'true'
      observer.disconnect()
    }, { threshold: 0.1 })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  return <div ref={ref} className={`bbb-entrance ${className}`}
    style={{ '--bbb-entrance-order': order } as CSSProperties}>{children}</div>
}

/** A decorative enhancement; all content and actions work without pointer input. */
export function PointerArtwork({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const reset = () => {
    ref.current?.style.setProperty('--bbb-pointer-x', '0')
    ref.current?.style.setProperty('--bbb-pointer-y', '0')
  }
  return <div ref={ref} className="bbb-pointer-artwork"
    onPointerMove={event => {
      if (event.pointerType !== 'mouse' || !window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return
      const bounds = event.currentTarget.getBoundingClientRect()
      if (!bounds.width || !bounds.height) return
      event.currentTarget.style.setProperty('--bbb-pointer-x', String((event.clientX - bounds.left) / bounds.width - 0.5))
      event.currentTarget.style.setProperty('--bbb-pointer-y', String((event.clientY - bounds.top) / bounds.height - 0.5))
    }} onPointerLeave={reset} onPointerCancel={reset}>{children}</div>
}

export function LandingNotes({ children }: { children: ReactNode }) {
  return <aside className="bbb-landing-notes" aria-label="Example design guidance">{children}</aside>
}
