import type { ArtworkKind } from './LandingArt'

export const artworkProjects: { id: ArtworkKind; title: string; category: string; description: string }[] = [
  { id: 'garden', title: 'A garden for the things we almost forgot', category: 'Editorial illustration · personal study', description: 'An improbable rooftop garden, an attentive gardener, and a cat with nowhere else to be. A personal illustration about finding room for the things we want to keep.' },
  { id: 'market', title: 'Meet me after the market', category: 'Poster · personal study', description: 'The last fruit stall stays open under a pale moon. A parked bicycle and a crooked striped awning turn a simple shopfront into the beginning of a story.' },
  { id: 'tides', title: 'An atlas of little tides', category: 'Cover illustration · personal study', description: 'A small sailboat takes the long route past a striped lighthouse. An imagined coastal notebook built from winding paths, wave marks, and places worth getting a little lost in.' },
]
