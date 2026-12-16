import { ThemeProvider } from '../../../components/ThemeProvider/ThemeProvider'
import { illustratorBrand } from './LandingBrands'
import { useId, useState } from 'react'
import { Button } from '../../../components/Button/Button'
import { ProjectArtwork } from './LandingArt'
import { LandingNotes } from './LandingMotion'

export function ImageReveal() {
  const [showConstruction, setShowConstruction] = useState(false)
  const id = useId()
  return <figure className="bbb-image-reveal">
    <div className="bbb-image-reveal__frame" data-construction={showConstruction || undefined} role="img"
      aria-label={showConstruction ? 'Construction grid: rooftop perspective, plant stems, gardener, and city windows.' : 'Finished rooftop garden illustration with a gardener, oversized plants, and a watching cat.'}>
      <ProjectArtwork kind="garden" decorative />
      <svg viewBox="0 0 600 700" className="bbb-image-reveal__construction" aria-hidden="true" focusable="false">
        <path className="bbb-art-paper" d="M0 0h600v700H0z" />
        <g className="bbb-art-ink-stroke" fill="none" strokeWidth="3" strokeDasharray="9 9">
          <path d="M96 0v700M256 0v700M375 0v700M538 0v700M0 110h600M0 278h600M0 397h600M0 516h600" />
          <circle cx="470" cy="110" r="61" /><path d="m96 397 279-81 163 104-282 96Zm0 0v303m160-184v184m282-280v280M167 350l-7-202m227 163 2-130m-109 97v95m-18 59 18-59 48 40" /><circle cx="280" cy="278" r="20" />
        </g>
      </svg>
    </div>
    <figcaption id={id} role="status">{showConstruction
      ? 'Construction study: the rooftop perspective, plant stems, and gardener share a structural grid.'
      : 'Finished study: a gardener and cat inhabit a rooftop above the city; the perspective grid holds the scene together.'}</figcaption>
    <Button variant="secondary" aria-pressed={showConstruction} aria-describedby={id}
      onPress={() => setShowConstruction(value => !value)}>Show construction</Button>
  </figure>
}

export function ImageRevealPattern() {
  return <ThemeProvider brand={illustratorBrand} className="bbb-landing-lab"><ImageReveal />
    <LandingNotes>Use a reveal to explain a real relationship between two views. Keep both views at the same dimensions, expose the comparison through a button, and update the caption with the selected view. Reduced motion changes the view immediately.</LandingNotes>
  </ThemeProvider>
}
