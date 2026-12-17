# Landing pages and motion examples

BBB's landing examples connect design reasoning to editable React/TypeScript and
plain CSS. They use shared controls, consumer-owned brand presets, and scoped page
composition. Source 0.4.0 introduced two page examples and four focused motion
examples. Local 0.4.5 retains the main BBB palette and native controls, with a
single live release-log work surface and two different opening compositions.
Publication follows the normal release process.

## Browse and copy

Open `/patterns?item=ID` in the running docs site. Each example offers live behavior,
design notes, source inspection, and a complete registry bundle. Select an example
for the relationship it explains, then adapt it to the actual content and identity.

| ID | Example | Useful relationship |
| --- | --- | --- |
| `maker-landing` | Patchboard: product page with subtle/strong gaming+hacker influence | Proposition, inspectable artifact, functional local demonstration |
| `artist-portfolio` | Ira Vale: illustrated studio journal | Artwork, project context, commission inquiry |
| `entrance-sequence` | Short, replayable introduction | Focal order and a stable settled view |
| `project-selection` | Index and selected illustration | Browsing with context; optional decorative pointer tilt |
| `image-reveal` | Finished illustration and construction study | A meaningful comparison with a selected caption |
| `scroll-story` | Readable chapters and supporting diagram | Sequence through ordinary scroll and real anchor links |

Check the selected manifest before adding an item. Existing apps remain pinned to
their recorded source release. The deployed registry may not yet include local
0.4.5 work. To evaluate the checkout before publication, build its registry and
use a new/isolated supported app:

```sh
# In the BBB checkout
npm run build:registry
npm run cli -- init --cwd /path/to/example-app --registry ./registry-dist --dry-run
npm run cli -- init --cwd /path/to/example-app --registry ./registry-dist
npm run cli -- add maker-landing artist-portfolio --cwd /path/to/example-app
```

Follow [adoption](ADOPTION.md) for the app's stylesheet and provider setup. Follow
[registry updates](REGISTRY.md#copying-and-updates) when adapting an older app;
the installer preserves owned edits and does not combine source releases.

## Use a page or borrow a mechanism

Both examples use the main BBB palette: paper and white surfaces, ink text and
actions, the support blue for details, and the tint in the illustrations.
`LandingBrands.ts` changes only the fictional names and logos; it inherits BBB's
colors, type roles, corner radii, and light/dark modes without overrides.

Patchboard uses BBB `BrandLogo`, `Link`, `Button`, `Textarea`, `Badge`,
`Collapsible`, and `SegmentedControl` around one source-to-result work surface.
Its output is a semantic list; it does not repeat the log in a snapshot card. Ira Vale uses BBB `BrandLogo`, `Card`, `Badge`, `Link`,
`Button`, `Dialog`, `TextField`, and `Textarea`. The replayable entrance example
also uses actual BBB cards and badges. Navigation remains a real `Link`; the
form's primary action is a standard BBB `Button`.

The quieter Patchboard opening aligns its introduction with the editor and log
below it. The stronger opening puts a shorter introduction in a narrow side
column, giving the working surface most of the width. On smaller containers the
introduction moves above the surface; on phones the source precedes its result.
Ira Vale uses a studio journal with narrative illustrations and an offset grid.
Page styles arrange components and media while keeping the components' own
surfaces, field treatment, control padding, corners, and interaction feedback.
A successful build briefly emphasizes the changed output; reduced motion shows
it immediately. The portfolio illustration settles like a print.

Use BBB's existing variants for a visual decision before replacing its styling.
A request for more character is a reason to reconsider layout, imagery, hierarchy,
and motion; it does not by itself require a different brand palette. An explicit
brief for another brand can still supply a complete preset.

```tsx
import { MakerLandingPage } from './bbb/patterns/MakerLandingPattern'
import { ArtistPortfolioPage } from './bbb/patterns/ArtistPortfolioPattern'

// Choose a page for an appropriate route, inside your app's main landmark.
<MakerLandingPage intensity="subtle" />
// Another route:
<ArtistPortfolioPage />
```

Page exports default to an `h1`; `headingLevel={2}` supports an embedded example.
The Gallery wrapper exports include explanatory notes and preview controls. The
pages own their brand boundaries and inherit surrounding color mode and locale.
Keep app-wide styles and document metadata in the consuming app.

The fictional identities and facts are sample content. Original SVG artwork lives
in `LandingArt.tsx`, with project data in `landingArtworkData.ts`. Replace it with
the artist's actual work and credits. Patchboard builds a log entirely in local
state; its notes disappear on reload. The inquiry preview validates input locally
and explicitly reports that nothing was sent. Connect real endpoints only as part
of the consuming product's actual requirements.

Reusable building blocks live in `LandingMotion.tsx`; composition styles live in
`LandingPatterns.css`; `LandingBrands.ts` demonstrates preset derivation without
provider-specific branches. Copied registry bundles preserve imports and include
their full source/dependency closure. Only import the mechanisms useful to a page.

## Motion decisions

Use the existing fast/medium tokens for control feedback. Landing choreography
has its own duration, stagger, travel, and type/composition roles in `tokens.css`.
These examples use CSS and React with no new animation dependency. A product may
choose an animation engine for richer timelines, gestures, or scenes when its
actual behavior warrants one.

- Entrance content is visible before enhancement and if observation is unavailable.
  Replay remounts the visual sequence while keeping its button focused.
- Selection uses pressed buttons, with visible text and a selected-artwork status.
  Optional mouse tilt carries no unique information; touch has a stable view.
- The image reveal has a real toggle, aligned dimensions, and captions for both
  views. Repeated activation reverses the transition immediately.
- Scroll chapters remain in document order. Anchor navigation works without
  observation; a sticky supporting view becomes inline in narrow layouts.
- Reduced motion removes entrances, pointer transforms, and spatial transitions.
  It preserves content and interaction state, including captions and selection.

Render and check the actual composition after changing media, copy, or a preset.
BBB controls do not establish accessibility of arbitrary surrounding content.
See [foundations](FOUNDATIONS.md) and [verification](QUALITY.md).

## Guidance for agents and catalog consumers

The six new catalog entries include optional literal `design` metadata. Registry
items expose it under `meta.bbb.design`; the manifest exposes it on each item.
Fields describe `kind` (`page` or `motion`), `influences`, `useWhen`, `adapt`, and
optional motion `trigger`/`reducedMotion`. It is guidance, not an automatic visual
scoring system. Existing entries can omit it.

The companion frontend skills can select a purpose, visual influences, layout,
and motion independently, then inspect relevant examples. A gaming influence
does not imply a game-launch business; a nonprofit does not inherit a product
pitch by borrowing its component. Use a common preset and concrete content
relationships to connect a blend.
