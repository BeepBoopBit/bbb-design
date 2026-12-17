# Reusable brand presets

A `BrandPreset` carries an identity, common visual choices, and complete light/dark
color maps. Pass the object directly to ThemeProvider; custom brands do not need
registration or changes to shared components. The named `bbb` (neutral) and `soft`
(periwinkle) presets are built in.

```tsx
import { createBrand, softBrand } from './bbb/foundations/brands'
import { ThemeProvider } from './bbb/components/ThemeProvider/ThemeProvider'
import { BrandLogo } from './bbb/components/BrandLogo/BrandLogo'
import { Button } from './bbb/components/Button/Button'
import './bbb/foundations/styles.css'

const north = createBrand({
  id: 'north',
  name: 'North',
  extends: softBrand,
  logo: { type: 'wordmark', text: 'north', suffix: '.', label: 'North' },
  tokens: {
    '--bbb-font-heading': 'var(--bbb-font-serif)',
    '--bbb-button-radius': 'var(--bbb-radius-full)',
  },
})

<ThemeProvider brand={north} mode="system">
  <BrandLogo />
  <Button>Continue</Button>
</ThemeProvider>
```

## Configuration and precedence

`schemaVersion: 1` identifies BBB's brand file format. `id` is a stable
lowercase identifier containing letters, digits, or hyphens; `name` is its readable
name. `logo` is either a wordmark or mode-specific image. `tokens` contains shared
typography, shape, spacing, depth, and motion choices. `modes.light` and `modes.dark`
contain complete color families and any mode-specific overrides, including shadows.
This is a BBB preset format; it is not a DTCG token interchange file.

`createBrand` inherits from BBB unless `extends` is supplied. It merges common
tokens and each color mode separately. Inheritance is flattened into the resulting
object, so JSON files do not depend on a separate preset registry. Treat exported
presets as immutable and use `createBrand` to derive a new identity.

Values resolve in this order: shared CSS foundations, preset common tokens, the
selected mode, then the provider's `tokens` overrides. Put color changes in both
mode maps; an existing mode value takes precedence over a common value. A nested
provider with no `brand` inherits its parent's preset and explicit overrides.
Changing only `mode` resolves that preset again, without leaking the previous
mode's palette. Supplying `brand` starts an independent identity boundary and resets
inherited explicit overrides. Pass shared overrides again when intentionally
applying them to another brand.

Locale, messages, mode, and density otherwise retain their existing inheritance.
Portals copy the resolved brand, mode, density, direction, language, and overrides.
The system color-mode setting stays responsive to OS changes. Reduced-motion
preferences override brand transition durations, including inline overrides.

Built-in values continue to live only in `src/foundations/tokens.css`.
`src/foundations/sync-tokens.mjs` derives portable `tokenDeclarations.ts` data for
`brands.ts`. Vite and registry builds synchronize it automatically; use
`npm run tokens:sync` after editing repository tokens, or
`node src/bbb/foundations/sync-tokens.mjs` after editing copied tokens.
There is no runtime CSS loader, network fetch, or second authored palette.
Existing CSS selectors remain available to stylesheet consumers.

## Typography and logos

Reuse and customize the components, tokens, and brand preset code under the MIT
license. Give your product its own name and logo. The BeepBoopBit and BBB names and
the **bbb.** wordmark are covered separately by the
[trademark policy](https://github.com/BeepBoopBit/bbb-design/blob/main/TRADEMARKS.md);
accurate attribution and compatibility references are welcome, and technical
identifiers such as `--bbb-*` may stay as they are.

`--bbb-font-sans` is the interface/body face. `--bbb-font-heading` and
`--bbb-font-wordmark` default to it and can change independently. `--bbb-font-serif`
provides a local serif fallback family; custom fonts must be loaded by the consuming
application. Continue to verify metrics and wrapping with the actual font.

`BrandLogo` reads the current preset, or accepts `brand={preset}` to choose an
identity explicitly while retaining the surrounding theme's visual roles. Its
accessible image name comes from `logo.label`; use `decorative` inside a link that
already names the destination. A text wordmark preserves left-to-right spelling
and its accent suffix. Wordmarks scale together to fit a narrow container, keeping
the full identity visible. BBB uses `bbb.` with the larger accent dot.

Image logos use `{ type: 'image', light: '/logo.svg', dark: '/logo-light.svg',
label: 'North' }`. `dark` is optional and falls back to `light`. Local asset paths
and HTTP(S) URLs are supported; ship those assets with the consuming app. Preset
exports reference assets rather than embedding them. Review logo sizing and clear
space in the intended layout.

## From a few seeds

`brandFromSeeds()` in `foundations/themeSeeds.ts` builds a complete preset from five
seed colors (accent, supporting, success, warning, danger), a grey tone (`pure`,
`cool`, `warm`, or `tinted` toward the accent), a corner roundness from 0 to 2, and
heading and body fonts. Every color family is derived in OKLCH for both modes, then
each foreground is moved in lightness until its pairing passes the contrast checks
below, so any seed produces a usable theme. `overrides` sets individual tokens on
top, per mode or shared.

```tsx
import { brandFromSeeds, defaultSeeds } from './bbb/foundations/themeSeeds'

const ember = brandFromSeeds({
  id: 'ember', name: 'Ember',
  seeds: { ...defaultSeeds, accent: '#e4572e', neutral: 'warm', roundness: 1.25 },
})
```

`sidebar` sets the sidebar apart: `match` (the app chrome), `tinted` (a soft accent
tint), `dark` (a dark panel in light mode, a deeper one in dark mode), or `accent`
(the accent itself, with text in its on-accent color). `tint` (0 to 1) sets how
colored the greys and paper are.

### Sidebar regions

Sidebars have their own color family: `--bbb-color-sidebar`, `-sidebar-text`,
`-sidebar-text-secondary`, `-sidebar-text-muted`, `-sidebar-raised` (the current item
and buttons), `-sidebar-hover`, `-sidebar-field`, `-sidebar-border`,
`-sidebar-accent`, `-sidebar-on-accent`, and `-sidebar-focus`. By default each one
is the matching everyday role, so nothing changes until a theme sets them.

Add the `bbb-sidebar-region` class to a sidebar. It paints the sidebar color and
points text, surfaces, borders, accent, and focus at the sidebar family, so the
navigation, buttons, fields, and badges inside stay readable on a dark or colored
sidebar without changes of their own. AppShell's sidebar is a region, and the
frame around its canvas takes the sidebar color. Overlays opened from a sidebar
render outside it and keep the everyday colors.

The logo stays BBB's; pass the result to `createBrand({ extends: ember, logo })` to
give it your own. Fonts outside Onest, Parkinsans, and Martian Mono are named, not
bundled: load them in your app.

## Theme studio

Open **Themes** in the site's top bar. Start from one of eight presets or duplicate
BBB or Soft, then:

1. Choose the seed colors and greys, corner roundness, and fonts. The preview shows
   navigation, a form, a table, a menu, and a dialog in light or dark mode, and the
   54 contrast checks run on every change.
2. Under **Advanced tokens**, set any token by hand for light colors, dark colors, or
   type, shape, and motion. Hand-set values win over the seeds; invalid values are
   refused and keep the previous one. Clear a value to return to the generated one.
3. **Use on site** applies the theme to every page, including the demo product. It
   is also listed in the appearance menu, next to Standard and Soft.
4. Export JSON (a preset for `ThemeProvider` or `createBrand()`) or scoped CSS once
   the contrast checks pass, or copy a share link. Studio exports also carry
   `studio.seeds`, which ThemeProvider ignores, so importing one restores its seeds
   exactly. For other presets the studio works out the closest seeds and keeps every
   other token as a hand-set value.

Themes are kept in this browser's local storage (`bbb-themes-v1`), any number of
them, and sync between open tabs. Deleting the theme the site uses returns it to
BBB; Undo brings it back.

## Validation and export APIs

- `brandTokenNames`: known public token names derived from the source stylesheet.
- `brandTokens(preset, mode)`: merged common/mode values, retaining aliases.
- `validateBrand(unknown)`: path/message issues for schema, identity, token names,
  complete color maps, invalid values, and unresolved/circular references. CSS
  syntax checks additionally use the browser's CSS parser when available.
- `checkBrandContrast(preset)`: browser-only results for 27 pairings in each mode
  (54 in all). Covers normal text, action hover/press, selected content, status
  feedback, focus/error edges, and the sidebar's text, current item, accent, and focus. Alpha is composited over the canvas; a translucent canvas
  reports an unknown result because its product background is unspecified.
- `parseBrand(json)` and `serializeBrand(preset)`: validate and read/write versioned
  JSON. Invalid input throws an error with the relevant paths. These validate the
  configuration; call the separate contrast function to check color pairings.
- `brandToCSS(preset)`: validated CSS for both modes, scoped by the preset ID.
  References remain `var(...)` expressions. Import after BBB styles and apply
  `data-bbb-theme`, `data-bbb-brand`, `data-bbb-mode`, and the `bbb-theme` class to
  static boundaries. CSS alone does not carry logo metadata or load assets.

For React consumers, importing JSON through `parseBrand` and passing the object to
ThemeProvider is the preferred path. Preset values and explicit token overrides
are inline on custom theme boundaries; use the preset/token API to change them.

Keep `schemaVersion` with exported data. Unknown versions are rejected rather than
silently interpreted. Schema migrations should be explicit when a later format is
introduced. Source token changes follow the release guidance in [ADOPTION.md](ADOPTION.md).

Automated checks supplement review of real layouts, keyboard behavior, fonts,
forced colors, images, and assistive technology; they do not certify a whole brand.
