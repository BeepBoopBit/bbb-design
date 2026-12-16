import { useId, useState } from 'react'
import { ThemeProvider } from '../../../components/ThemeProvider/ThemeProvider'
import { Link } from '../../../components/Link/Link'
import { Button } from '../../../components/Button/Button'
import { Card } from '../../../components/Card/Card'
import { Badge } from '../../../components/Badge/Badge'
import { BrandLogo } from '../../../components/BrandLogo/BrandLogo'
import { Dialog } from '../../../components/Dialog/Dialog'
import { TextField } from '../../../components/TextField/TextField'
import { Textarea } from '../../../components/Textarea/Textarea'
import { Entrance, LandingNotes, PointerArtwork } from './LandingMotion'
import { ProjectArtwork } from './LandingArt'
import { artworkProjects } from './landingArtworkData'
import { illustratorBrand } from './LandingBrands'

function CommissionInquiry() {
  const [prepared, setPrepared] = useState(false)
  return <Dialog title="Tell me about your idea" description="A local inquiry preview. Nothing is sent from this example."
    trigger={<Button>Let’s make something <span aria-hidden="true">↗</span></Button>}>
    <form className="bbb-portfolio__inquiry" onSubmit={event => { event.preventDefault(); setPrepared(true) }}
      onChange={() => setPrepared(false)}>
      <TextField label="Your name" name="name" autoComplete="name" required />
      <TextField label="Email address" name="email" type="email" autoComplete="email" required />
      <Textarea label="A little about your project" name="project" rows={4} required />
      <Button type="submit">Preview inquiry</Button>
      <p role="status">{prepared ? 'Your inquiry preview is ready. Nothing has been sent; this example has no delivery connection.' : ''}</p>
    </form>
  </Dialog>
}

export function ArtistPortfolioPage({ headingLevel = 1 }: { headingLevel?: 1 | 2 }) {
  const id = useId()
  const Heading = `h${headingLevel}` as const
  const SectionHeading = headingLevel === 1 ? 'h2' : 'h3'
  const ProjectHeading = headingLevel === 1 ? 'h3' : 'h4'
  return <ThemeProvider brand={illustratorBrand} className="bbb-landing-page">
    <section className="bbb-portfolio" aria-label="Ira Vale illustration portfolio">
      <header className="bbb-portfolio__header"><Link variant="quiet" className="bbb-portfolio__wordmark" href={`#${id}-top`} aria-label="Ira Vale home"><BrandLogo decorative /></Link>
        <nav aria-label="Ira Vale navigation"><Link href={`#${id}-work`}>Selected work</Link><Link href={`#${id}-about`}>A little about me</Link></nav>
      </header>
      <div className="bbb-portfolio__hero" id={`${id}-top`}>
        <Entrance className="bbb-portfolio__masthead"><p className="bbb-landing-label">Ira’s field notes / independent illustration</p><Heading>LOOK<br /><span>A LITTLE</span><br />CLOSER.</Heading>
          <div className="bbb-portfolio__hero-note"><span className="bbb-portfolio__edition bbb-landing-label">OPEN<br />STUDIO<br />01—03</span><p className="bbb-portfolio__intro">A rooftop garden. The last stall at the market. A very small boat.<br />I draw places with a story still happening.</p></div>
          <Link className="bbb-portfolio__work-link" href={`#${id}-work`}>Step inside the sketchbook <span aria-hidden="true">↓</span></Link>
        </Entrance>
        <Entrance order={1} className="bbb-portfolio__hero-art"><Card><figure><div className="bbb-portfolio__art-label"><span className="bbb-landing-label">From the rooftop series</span><span aria-hidden="true">↙</span></div><PointerArtwork><ProjectArtwork kind="garden" /></PointerArtwork><figcaption><span>01 / A garden for the things we almost forgot</span><Badge>Personal study</Badge></figcaption></figure></Card></Entrance>
      </div>
      <section className="bbb-portfolio__work" aria-labelledby={`${id}-work`}>
        <div className="bbb-portfolio__section-heading"><SectionHeading id={`${id}-work`} tabIndex={-1}>Three places.<br />Plenty to get lost in.</SectionHeading><span className="bbb-landing-label">Selected personal studies / 01—03</span></div>
        <div className="bbb-portfolio__grid">{artworkProjects.map((project, index) => <Entrance key={project.id} order={index}>
          <Card><figure><ProjectArtwork kind={project.id} /><figcaption><span className="bbb-landing-label">0{index + 1} / {project.category}</span><ProjectHeading>{project.title}</ProjectHeading>
            <Dialog title={project.title} description={project.category} className="bbb-portfolio__project-dialog"
              trigger={<Button variant="ghost">Explore {index === 0 ? 'the garden' : index === 1 ? 'the market' : 'the tides'} <span aria-hidden="true">↗</span></Button>}>
              <ProjectArtwork kind={project.id} /><p>{project.description}</p>
            </Dialog>
          </figcaption></figure></Card>
        </Entrance>)}</div>
      </section>
      <section className="bbb-portfolio__about" aria-labelledby={`${id}-about`}>
        <Card className="bbb-portfolio__studio-note" title="From Ira’s desk" description="Three personal studies" variant="quiet" headingLevel={headingLevel === 1 ? 2 : 3}><p>Editorial illustration<br />Posters & covers</p><Badge tone="accent">Independent studio</Badge></Card>
        <div><span className="bbb-landing-label">A little about me</span><SectionHeading id={`${id}-about`} tabIndex={-1}>The detour is<br />usually the point.</SectionHeading>
          <p>I’m Ira. I make illustrated places for stories, posters, and covers. I start with something I noticed: a stubborn plant, a crooked awning, a boat taking the long way home.</p>
          <p>These are personal studies. Have a place or a story you’d like to put on paper?</p><CommissionInquiry />
        </div>
      </section>
      <footer className="bbb-portfolio__footer"><span>Ira Vale / illustration & little worlds</span><Link href={`#${id}-top`}>Back to the top ↑</Link></footer>
    </section>
  </ThemeProvider>
}

export function ArtistPortfolioPattern() {
  return <div className="bbb-landing-example"><ArtistPortfolioPage headingLevel={2} />
    <LandingNotes>Fictional illustrator with three original narrative SVG scenes. BBB’s primary palette, BrandLogo, Card, Badge, Button, fields, and Dialog frame the work as an open studio journal. Layout, artwork, and contact-sheet annotations establish character within the shared system. Project dialogs preserve context; the inquiry form validates locally and labels its actual outcome. Replace the sample identity, artwork, and delivery connection for a real portfolio.</LandingNotes>
  </div>
}
