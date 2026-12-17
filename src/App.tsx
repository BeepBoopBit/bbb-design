import { lazy, Suspense, useEffect, useState } from 'react'
import { ThemeProvider } from './components/ThemeProvider/ThemeProvider'
import { Gallery } from './pages/Gallery/Gallery'
import { GalleryAppearance } from './pages/Gallery/components/GalleryAppearance'
import type { Appearance } from './pages/Gallery/components/GalleryAppearance'
import { GalleryShell } from './pages/Gallery/components/GalleryShell'
import { useGalleryLocation } from './pages/Gallery/useGalleryLocation'
import { galleryItems } from './pages/Gallery/galleryItems'
import { sections } from './pages/Gallery/sections'
import { LoadingIndicator } from './components/LoadingIndicator/LoadingIndicator'
import { Home } from './pages/Home/Home'
import { componentPages, isComponentPage, isCompositionPage } from './pages/ComponentDocs/componentRoutes'
import { ProductApp } from './pages/Product/Product'
import './pages/Site/Site.css'

/** The Taskboard reference product lives at /product and is not part of the gallery shell. */
function isProductPath() {
  return window.location.pathname.replace(/\/$/, '').endsWith(`${import.meta.env.BASE_URL.replace(/\/$/, '')}/product`)
}

const GetStarted = lazy(() => import('./pages/GetStarted/GetStarted'))
const ButtonDocs = lazy(() => import('./pages/ComponentDocs/ButtonDocs'))
const CompositionDocs = lazy(() => import('./pages/ComponentDocs/CompositionDocs'))
const LibraryDocs = lazy(() => import('./pages/ComponentDocs/LibraryDocs'))
function readAppearance(): Appearance {
  try {
    const saved = JSON.parse(localStorage.getItem('bbb-gallery-appearance') ?? '{}')
    return {
      brand: saved.brand === 'soft' ? 'soft' : 'bbb',
      mode: ['light', 'dark', 'system'].includes(saved.mode) ? saved.mode : 'system',
      density: saved.density === 'compact' ? 'compact' : 'comfortable',
    }
  } catch {
    return { brand: 'bbb', mode: 'system', density: 'comfortable' }
  }
}
function App() {
  const [appearance, setAppearance] = useState(readAppearance)
  const location = useGalleryLocation()
  const { page, category, item, navigate } = location
  useEffect(() => {
    const title = page === 'home' ? 'Thoughtful interfaces, built with BBB' : page === 'getting-started' ? 'Get started'
      : isComponentPage(page) ? componentPages[page]
      : item ? galleryItems.find(entry => entry.id === item)?.name ?? sections[category].label : sections[category].label
    document.title = `${title} · BBB design system`
    document.querySelector('meta[name="description"]')?.setAttribute('content', page === 'home'
      ? 'Editable React components, design foundations, and patterns. Copy the source into your app, customize it, and make it your own.'
      : page === 'getting-started'
      ? 'Copy BBB components into your React app. Set up the CLI, add components, and make the source your own.'
      : isComponentPage(page) ? `Use the BBB ${componentPages[page]} component: interactive examples, installation, variants, accessibility, and API reference.`
      : 'Shared design foundations and reusable components for BBB products.')
  }, [page, category, item])
  function changeAppearance(next: Appearance) {
    setAppearance(next)
    try {
      localStorage.setItem('bbb-gallery-appearance', JSON.stringify(next))
    } catch {
      /* In-memory preferences still work when storage is unavailable. */
    }
  }

  if (isProductPath()) {
    return (
      <ThemeProvider {...appearance} locale="en-US">
        <ProductApp appearance={appearance} onAppearance={changeAppearance} />
      </ThemeProvider>
    )
  }

  return (
    <ThemeProvider {...appearance} locale="en-US">
      <GalleryShell
        page={page}
        onPageNavigate={page => navigate({ page })}
        category={category}
        item={page === 'gallery' ? item : undefined}
        isolated={Boolean(item) && page === 'gallery'}
        onSection={category => navigate({ page: 'gallery', category, item: undefined, query: '' })}
        onItem={id => navigate({ page: 'gallery', category: galleryItems.find(entry => entry.id === id)?.category ?? category, item: id, query: '' })}
        appearance={
          <GalleryAppearance
            value={appearance}
            onChange={(next) => {
              setAppearance(next)
              try {
                localStorage.setItem('bbb-gallery-appearance', JSON.stringify(next))
              } catch {
                /* In-memory preferences still work when storage is unavailable. */
              }
            }}
          />
        }
      >
        {page === 'home' ? <Home /> : page === 'button'
          ? <Suspense fallback={<LoadingIndicator label="Loading Button documentation…" />}><ButtonDocs /></Suspense>
          : isComponentPage(page)
          ? <Suspense fallback={<LoadingIndicator label="Loading component documentation…" />}>{isCompositionPage(page) ? <CompositionDocs key={page} id={page} /> : <LibraryDocs key={page} id={page} />}</Suspense>
          : page === 'getting-started'
          ? <Suspense fallback={<LoadingIndicator label="Loading getting started…" />}><GetStarted /></Suspense>
          : <Gallery location={location} />}
      </GalleryShell>
    </ThemeProvider>
  )
}
export default App
