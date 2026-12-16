import { ThemeProvider } from '../../../components/ThemeProvider/ThemeProvider'
import { illustratorBrand } from './LandingBrands'
import { useState } from 'react'
import { Button } from '../../../components/Button/Button'
import { ProjectArtwork } from './LandingArt'
import { artworkProjects } from './landingArtworkData'
import { LandingNotes, PointerArtwork } from './LandingMotion'

export function ProjectSelection() {
  const [selected, setSelected] = useState(artworkProjects[0].id)
  const project = artworkProjects.find(project => project.id === selected)!
  return <div className="bbb-project-selection">
    <div className="bbb-project-selection__index" role="group" aria-label="Choose an illustration">
      {artworkProjects.map((item, index) => <Button key={item.id} variant="ghost"
        aria-pressed={item.id === selected} className="bbb-project-selection__choice"
        onPress={() => setSelected(item.id)}>
        <span className="bbb-landing-label">0{index + 1}</span><span>{item.title}</span><span aria-hidden="true">↗</span>
      </Button>)}
    </div>
    <div className="bbb-project-selection__detail">
      <PointerArtwork><ProjectArtwork key={project.id} kind={project.id} /></PointerArtwork>
      <p className="bbb-landing-label">{project.category}</p>
      <p role="status">Selected: {project.title}</p>
    </div>
  </div>
}

export function ProjectSelectionPattern() {
  return <ThemeProvider brand={illustratorBrand} className="bbb-landing-lab"><ProjectSelection />
    <LandingNotes>Use selection when visitors benefit from keeping an index beside an inspectable artifact. Pressed buttons work through keyboard and touch. Pointer tilt is decorative, has no exclusive information, and is disabled for reduced motion and coarse pointers.</LandingNotes>
  </ThemeProvider>
}
