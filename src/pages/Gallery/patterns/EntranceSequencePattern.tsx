import { ThemeProvider } from '../../../components/ThemeProvider/ThemeProvider'
import { patchboardBrand } from './LandingBrands'
import { useState } from 'react'
import { Button } from '../../../components/Button/Button'
import { Card } from '../../../components/Card/Card'
import { Badge } from '../../../components/Badge/Badge'
import { Entrance, LandingNotes } from './LandingMotion'

export function EntranceSequencePattern() {
  const [generation, setGeneration] = useState(0)
  return <ThemeProvider brand={patchboardBrand} className="bbb-landing-lab">
    <div className="bbb-landing-lab__toolbar">
      <p>First the idea. Then the evidence.</p>
      <Button variant="secondary" onPress={() => setGeneration(value => value + 1)}>Replay entrance</Button>
    </div>
    <div className="bbb-entrance-sequence" key={generation}>
      {[
        ['01 / Orient', 'A place for your next idea', 'Give the main proposition a clear first moment.'],
        ['02 / Explain', 'Show something worth inspecting', 'Let a representative artifact support the claim.'],
        ['03 / Invite', 'A useful next step', 'Keep the action available throughout the sequence.'],
      ].map(([number, title, description], order) => <Entrance key={number} order={order}>
        <Card className="bbb-motion-tile" title={title} description={description} headingLevel={4} action={<Badge>{number}</Badge>} />
      </Entrance>)}
    </div>
    <LandingNotes>Use a short stagger to establish reading order. Content starts visible, observation is optional, and reduced motion shows the settled composition. Replay remounts only the presentation; focus stays on the button.</LandingNotes>
  </ThemeProvider>
}
