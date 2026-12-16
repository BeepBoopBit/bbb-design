# BBB brand foundations

BBB ships **neutral by default**: ink on white, true greys, and black as the single
accent. The default carries no product identity on purpose. Its job is to look
finished out of the box and to take on *your* brand with a handful of values.

What stays constant across brands is the **shape** of the system: generous
rounding, hairline rings with soft shadows instead of heavy borders, card surfaces,
an inset canvas, and calm, friendly type. Colour is the part you change.

## The five brand swatches

| Swatch | Light | Dark | Token | Role |
| --- | --- | --- | --- | --- |
| Ink | `#18181B` | `#FAFAFA` | `--bbb-brand-ink` | Text and identity |
| Accent | `#18181B` | `#FAFAFA` | `--bbb-brand-accent` | Primary action, selection, focus, current place |
| Support | `#2563EB` | `#60A5FA` | `--bbb-brand-support` | Information and supporting details |
| Tint | `#F4F4F5` | `#27272A` | `--bbb-brand-tint` | Soft supporting surface |
| Paper | `#F4F4F5` | `#09090B` | `--bbb-brand-paper` | App chrome behind the content canvas |

Semantic roles (`--bbb-color-*`) resolve from these swatches, so most brands only
need the five swatches, plus the accent's hover/pressed/subtle steps.

## Branding BBB

Create a preset and pass it to `ThemeProvider`. Inheritance is flattened, so a saved
preset has no dependency on a registry.

```ts
import { createBrand } from './foundations/brands'

export const acme = createBrand({
  id: 'acme',
  name: 'Acme',
  logo: { type: 'wordmark', text: 'acme', suffix: '.', label: 'Acme' },
  modes: {
    light: {
      '--bbb-brand-accent': '#555de3',
      '--bbb-color-accent-hover': '#464ace',
      '--bbb-color-accent-pressed': '#393baf',
      '--bbb-color-accent-text': '#464ace',
      '--bbb-color-accent-subtle': '#e5e9ff',
      '--bbb-color-accent-subtle-hover': '#d9deff',
    },
    dark: { '--bbb-brand-accent': '#97a1ff', '--bbb-color-on-accent': '#121428' },
  },
})

<ThemeProvider brand={acme} mode="system">…</ThemeProvider>
```

The showcase's Themes demo puts the default next to **Soft**, a complete example
brand (periwinkle accent, cool mist chrome) in `src/showcase/softBrand.ts`.
Shared tokens such as fonts and radii can be overridden via `tokens` the same way.

## Surfaces

1. **Chrome** (`--bbb-color-chrome`): the app frame and sidebars.
2. **Canvas** (`--bbb-color-canvas`): the inset content panel.
3. **Surface** (`--bbb-color-surface`): cards, rows, menus and dialogs, lifted with
   `--bbb-shadow-card` (hairline ring + soft shadow) or `--bbb-shadow-float`.

## Use colour with a purpose

- **Accent is a budget.** Each view has one filled accent action. Selection, focus
  and the current navigation item also use the accent. Everything else is neutral.
- **Static icons are neutral.** Colour belongs to user data (projects, labels,
  `--bbb-color-priority-1…4`) and to status (success, warning, danger, support).
- **Check contrast.** Text pairs meet 4.5:1 and meaningful non-text marks 3:1 in both
  modes. Check a new brand's pairs with the helpers in `brandContrast.ts`; a pale
  accent needs a dark `--bbb-color-on-accent`.

## Wordmark

The default logo is the lowercase wordmark **bbb.** in the heading font: letters in
`--bbb-color-text`, final period in `--bbb-color-accent`. `BrandLogo` renders the
current preset's logo (wordmark or light/dark image). When the logo is a link,
name its destination for assistive technology.

## Typography

| Role | Family | Token |
| --- | --- | --- |
| Interface and body | Onest | `--bbb-font-sans` |
| Headings and wordmark | Parkinsans | `--bbb-font-heading`, `--bbb-font-wordmark` |
| Code and shortcuts | Martian Mono | `--bbb-font-mono` |

Load the fonts in the host page (e.g. Google Fonts). Components use proportional
digits because Onest's tabular figures add uneven gaps.
