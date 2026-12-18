<p align="center">
  <img src="public/icon.png" alt="BBB design system icon" width="160" height="160">
</p>

# BBB design system

Editable React components, design foundations, and patterns for BBB products.
Copy the source into your app, customize it, and own the files.

[Explore Gallery](https://ui.beepboopbit.com/gallery) ·
[Get started](https://ui.beepboopbit.com/getting-started)

## Add to your app

Use Node.js 24 and npm with an existing React 19.2.x, TypeScript 6.x or 7.x, Vite app
using plain CSS. [Create an app first](docs/ADOPTION.md#create-an-app) if needed.
Run the published installer inside your app. The CLI downloads components from
the [live source registry](https://ui.beepboopbit.com/r/manifest.json); no BBB
repository clone is needed:

```sh
npx @beepboopbit/ui@latest init --dry-run
npx @beepboopbit/ui@latest init
npx @beepboopbit/ui@latest add button text-field dialog
npx @beepboopbit/ui@latest list
```

The CLI downloads from `https://ui.beepboopbit.com/r/`, copies complete source and
styles into `src/bbb/`, and installs missing third-party dependencies. `init` sets
up the stylesheet and prints a ThemeProvider snippet to place around your app.
Import components from your copied files and edit them freely. The installer is
not a runtime dependency, and there is no `bbb-design` component package to install.

`--dry-run` previews changes. Existing edits are preserved, and `bbb.json` plus the
copied `.bbb-source.json` record keep later additions on the same source release.
Follow [Get started](https://ui.beepboopbit.com/getting-started) or the
[adoption guide](docs/ADOPTION.md) for exact directory choices, stylesheet and
ThemeProvider setup, a working first component, and production builds. Gallery's
**View code** also offers manual bundle downloads without a repository clone.
`npx` runs the installer without adding it as an app dependency.

## Documentation

- [Copying source and updates](docs/ADOPTION.md)
- [CLI commands](packages/cli/README.md)
- [Registry generation and maintenance](docs/REGISTRY.md)
- [Brand, token, icon, and component customization](docs/CUSTOMIZATION.md)
- [Reusable presets and the theme studio](docs/BRANDS.md)
- [Motion, layout, state, and accessibility foundations](docs/FOUNDATIONS.md)
- [Landing pages, portfolios, and motion examples](docs/LANDING.md)
- [Content and language](docs/CONTENT.md)
- [Browser and visual verification](docs/QUALITY.md)
- [Releases and deployment](docs/RELEASING.md)
- [Changelog](CHANGELOG.md)

New controls include calendar/date/range/time inputs, numeric stepping, multi-select,
tag entry, uploads, sliders, segmented controls, and step progress. New patterns
cover sign-in/password recovery, onboarding, multi-step validation and retry, dirty
form confirmation, and loading/offline/access/not-found recovery. These examples
use local state; authentication, saving, and upload progress are demonstrations.

## Gallery and component development

To work on BBB itself, use Node.js 24 and npm in this repository:

```sh
npm ci
npm run dev
```

The development server listens on `0.0.0.0` for access from other devices on your
network. Open the URL printed by Vite. `/` introduces BBB with interactive examples,
brand previews, and setup links. `/gallery` contains the full library, while
`/getting-started` renders the setup guide from `docs/ADOPTION.md`.
Focused `/components/{id}` documentation covers `button`, `button-group`,
`toggle`, `toggle-group`, `input-group`, `collapsible`, `drawer`, `hover-card`,
`navigation-menu`, `separator`, `native-select`, `select`, `dialog`, `table`,
`calendar`, and `file-upload`. Each page includes live previews, installation,
states, keyboard guidance, and API references.
The shared header links to Docs, Components, Patterns, and Foundations, and searches
the full catalog. Existing Gallery query links continue to work.

Use the single sun/moon icon button for a quick mode change, or **Appearance** to
switch BBB/Soft, light/dark/system mode, and comfortable/compact density. Themes
demonstrates both brands and exports CSS; Theme accessibility checks live color pairings.

Our design principle is **Apple-quality craft**: clean, modern interfaces with
clear hierarchy, generous space, quiet surfaces, and careful interaction details.
BBB keeps its own visual language while aiming for the finish and familiarity of
a first-party Apple app. The homepage demonstrates the system through interactive
examples, brand customization, and a direct path to copying the source.

Gallery includes fifteen foundations, eighty component examples, and eighteen
patterns. Components cover actions, forms, identity, content, menus, navigation,
and feedback. Patterns combine them into complete experiences: Profile form,
Settings, Collection, Workspace shell, and Sidebar dropdowns.
Search by name or keyword, or filter by category. URLs preserve the selected category, search, or isolated example. Each card offers source code, reset, API documentation, and a direct link. The previews use real shared components;
FilterGroup and Icon also appear throughout the Gallery controls.

The local 0.4.5 source line includes two contrasting landing pages and four motion
patterns. Patchboard demonstrates subtle/strong gaming+hacker influence through
a live release board. Ira Vale presents a studio journal with original narrative
scenes, project dialogs, and an inquiry preview. Both use the main BBB palette and
shared components with their native styling. See the
[landing guide](docs/LANDING.md) for selection, adaptation, and local registry use.

Interface icons use [Lucide](https://lucide.dev/) outline artwork through the shared
`Icon` component. Prefer canonical Lucide names; the original BBB names remain
compatible aliases. Use `lucideIconNames` for the canonical selection or
`iconNames` to include aliases. Size and stroke follow `--bbb-icon-size` and
`--bbb-icon-stroke` (2). Extend the shared registry with named Lucide imports
instead of maintaining parallel SVG sets in products. Lucide is distributed under
the ISC license; its notice is included in `LICENSE-LUCIDE`.

React Aria Components supplies unstyled keyboard, selection, and overlay behavior.
BBB controls their appearance through the shared tokens. TextField and Textarea retain native form elements.
Select, Combobox, and DropdownMenu share the same floating surface and option styling. See the [component API guide](./src/components/README.md)
for all props, usage examples, and interaction contracts.

Develop pages by composing components. Define all visual values in
`src/foundations/tokens.css`, then reference those variables from component styles.
The palette and scale evolve together, guided by this quality standard.

- **Color:** deliberately neutral by default: ink on white, true greys, a paper
  chrome behind an inset white canvas, and a blue for supporting details. It is
  meant to be branded; the built-in Soft preset (periwinkle) shows how far one
  preset can move it. Semantic success, warning, and error colors remain distinct.
  Hover, pressed, and focus values are shared.
- **Type:** Onest for interface text, Parkinsans for headings, Martian Mono for
  code, each falling back to system fonts. This site loads them from Google Fonts;
  load them in your app the same way, self-host them, or replace the
  `--bbb-font-*` tokens.
- **Space and shape:** a 4px spacing rhythm, 10/14/18/24px corner radii, and 40px
  standard controls. Labeled fields have a 72px minimum height with room to grow;
  compact buttons are 36px and switch interaction areas are 44px.
- **Depth and motion:** inset, base, and translucent surfaces; subtle card,
  control, and raised shadows. Control transitions are 160ms; tab selection
  and panel transitions are 240ms. Reduced motion removes transitions and spinner
  rotation while keeping the loading label visible.

All values live in `src/foundations/tokens.css`. The `--bbb-color-accent` token
drives buttons, switches, and selection; `--bbb-color-supporting` supplies the blue
for information and details. Focus uses `--bbb-color-focus` with the
`--bbb-shadow-focus` halo. Use `--bbb-radius-*` for shape and
`--bbb-shadow-*` for elevation, as demonstrated by the Surfaces preview.

See [Branding BBB](./src/foundations/BRAND.md) for the five brand swatches (ink,
accent, support, tint, paper), what each one drives, and how to make a preset. Import `src/foundations/tokens.css` in other products to reuse the system.

| Component   | Main props                                                                                         | Native behavior                                                                                                                         |
| ----------- | -------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Button      | `variant`: primary / secondary / ghost / danger; `size`: sm / md; `loading`; `iconOnly`; `onPress` | Common button attributes and button ref; loading adds a spinner, sets `aria-busy`, and disables activation; defaults to `type="button"` |
| Badge       | `tone`: neutral / accent / success / warning; `dot`                                                | Span attributes and children                                                                                                            |
| TextField   | `label`, `hideLabel`, `hint`, `error`, `leadingIcon`, `trailingAction`                             | Input attributes and ref; associates labels and messages with the input                                                                 |
| FilterGroup | `label`, `value`, `options`, `onChange`                                                            | A labeled group of buttons with pressed states                                                                                          |
| Switch      | `label`, `description`, `checked` / `defaultChecked`, `onChange`, `disabled`                       | Native checkbox with switch semantics; supports Space, form attributes, and an input ref                                                |
| Icon        | `name`: see `IconName` in `Icon.tsx`                                                               | Decorative SVG; give its parent control an accessible name                                                                              |

Keep meaningful text inside a loading Button (for example, `Saving…`); the spinner
is decorative. Switch supports both controlled and uncontrolled state. Its visible
label and optional description are associated with the input. TextField preserves
native input attributes and associates `error` or `hint` with the input; an error
also sets `aria-invalid`.

Fields use soft filled surfaces with persistent inset labels and generous padding.
Focus and errors share one continuous edge, without an additional ring. The full
Profile form preview shows these controls together, with local save, discard,
validation, and responsive layouts.
Find it under **Patterns**, alongside a Settings composition with workspace
members, preferences, and local invitations. Avatars, avatar groups, cards, list
rows, settings sections, and empty states each have their own **Components** entry.
Photo selection and invitation actions affect only their local examples.
Checkboxes have animated marks; radio options sit in a shared inset surface.

The **Collection** pattern composes Table, Pagination, Filter chips, Breadcrumbs,
and Link with the existing form controls and overlays. Search and filters narrow
the projects; sortable headers reorder them. Row selection carries across pages,
with a visible count before bulk archiving. Row menus restore archived projects,
and project names open detail dialogs. Refresh demonstrates loading without
resetting local edits. Filter changes clear selection and return to the first
page. Empty results offer recovery, and narrow tables scroll within their own
surface. All project actions use local sample data.

The **Workspace shell** pattern composes Sidebar navigation, Page header, and
Sheet into an application workspace with Overview, Projects, and Members views.
Its sidebar becomes a navigation sheet when the example has less space. Selecting
a destination focuses its heading; dismissing the sheet returns to the menu
button. Workspace details can be edited, saved, or canceled in a separate sheet,
and each project has a details sheet. These actions update local example state.
The three new components also have independent **Components** previews.

On desktop, the icon beside the sidebar title switches between the full sidebar
and a compact icon rail. Destinations remain clickable, the current view stays
highlighted, and tooltips identify each icon on hover or keyboard focus. The same
toggle expands the sidebar and retains focus. Icons and rows keep their position
while full-size labels reveal smoothly, including when a toggle is reversed
mid-animation. Reduced motion makes both transitions instant. The current view
and desktop collapse preference survive switches to the mobile layout.

The Gallery page uses the same SidebarNavigation, SidebarToggle, and Sheet as
this pattern. Collapse the sidebar beside “Explore BBB” to keep navigating by
icon, then use the same toggle to show labels again. On narrow screens, the menu opens the library in a navigation
sheet. Category links stay in sync with the filters, preserve search, and move
focus to the content after selection.

Sheets share Dialog's modal behavior, with an independently scrolling body,
persistent header/actions, and reduced-motion support. Gallery previews and
control labels reflow at enlarged text sizes, including 200% text at 320px.

In Gallery, try the dropdowns by keyboard, submit or cancel a dialog, switch tabs,
expand an accordion, or display a notification. Form examples demonstrate
validation and disabled states; Combobox also has error, loading, and empty results.
Progress can advance to completion, and Skeleton reveals its loaded content.
Disabled controls and the loading Button are intentionally inactive examples.
Search and category changes derive their counts from the catalog.

To add a gallery entry:

1. Build a reusable piece in `src/components/`, or extend a foundation.
2. Create its live preview in `src/pages/Gallery/previews/`. For a complete task or
   screen composed from shared pieces, use `src/pages/Gallery/patterns/` instead.
3. Register it in `src/pages/Gallery/galleryItems.ts` with a category, description,
   and search keywords. Counts and filters derive from this catalog.

Use **Patterns** for complete compositions. Keep their copy, layout, and sample
state in Gallery, and their reusable
controls in `src/components/`. Site pages live under `src/pages/`; add an explicit
HTML entrypoint in `scripts/finish-site.mjs` for each new route so production deep
links work without turning missing assets into successful app responses.

## Checks and production build

```sh
npm run lint
npm run build
npm run build:registry
npm run test:registry
npm run test:copy
npm test
npm run test:browsers
npm run test:visual
npm run preview
```

The build command checks TypeScript and writes the production app to `dist/`.
The preview command serves that build locally. Use `npm ci` for reproducible
installs from the lockfile.

`npm test` runs Playwright behavior checks and axe accessibility scans in Chromium,
including narrow layouts and open overlays. Install the browser once with
`npx playwright install chromium` (or `npx playwright install --with-deps chromium`
on a Linux CI image). Tests start an isolated Vite server on port 5180. Traces for
failures are written to the ignored `test-results/` directory. Runtime UI libraries
are split into a separate production chunk for caching.

`npm run release:prepare` stages the site, source registry, and CLI tarball locally.
GitHub Actions runs release, browser, hosting, and packed-consumer checks
only when a Git tag is pushed. Passing checks deploy that tag's checked site to
`ui.beepboopbit.com`. Once npm trusted publishing is configured and enabled, new
CLI versions publish after deployment verification. Branch pushes and pull requests
do not run the workflow.
See [releases and deployment](docs/RELEASING.md) before pushing a release tag.

The open Combobox scan excludes React Aria's documented
[`aria-hidden-focus` false positive](https://github.com/adobe/react-spectrum/wiki/Known-accessibility-false-positives).
Separate keyboard checks verify Tab/Shift+Tab dismissal and background restoration.
Other scans keep the rule enabled. Browser automation does not replace testing
with VoiceOver or other assistive technology.

The completion suite also runs in Firefox and WebKit through `test:browsers`.
Visual baselines cover brands, modes, density, RTL, enlarged text, and key overlays.
The baselines are local and gitignored; generate and compare them with
`npm run test:container -- --project=visual` in the pinned rendering environment;
see [the quality guide](docs/QUALITY.md) for browser setup and snapshot review.

New foundations cover content conventions and internationalization. ThemeProvider
accepts shared message overrides, derives direction from the locale, and carries
language into portals. New controls include PasswordField, VerificationCode,
DescriptionList, Toolbar, InlineEdit, CommandSearch, and CommandPalette. Workspace
search and Advanced table patterns demonstrate their use; Authentication now
composes the shared password and code inputs.

See the [foundations guide](docs/FOUNDATIONS.md) for shared behavior and
accessibility conventions.

The **theme studio** (`/themes`) builds a theme from five seed colors, a grey and
its tint, a sidebar style, corner roundness, and fonts, with every token editable
by hand. It checks 54 contrast pairings across both modes, saves any number of themes in the browser,
applies one across the whole site, and exports JSON presets or scoped CSS.
Presets go directly into ThemeProvider without component changes.

Scaffolded with Vite's official [React + TypeScript template](https://vite.dev/guide/).

## License

BBB source is available under the [MIT license](LICENSE). Keep the included
[Lucide notice](LICENSE-LUCIDE) when copying source.

The BeepBoopBit and BBB names and the **bbb.** wordmark are covered separately by
the [trademark policy](TRADEMARKS.md). You may reuse the code, styles, and tokens,
including commercially, and refer accurately to the project. Use your own branding
for independent products and forks so they are distinguishable from official BBB
releases.
