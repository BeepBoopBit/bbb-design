import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { projectRoot } from './registry.mjs'

// Explicit HTML entrypoints let Cloudflare serve
// deep links while keeping missing registry files and assets as real HTTP 404s.
const html = await readFile(resolve(projectRoot, 'dist/index.html'), 'utf8')
for (const [page, title, description] of [
  // /gallery is kept so older links still load; the app rewrites them to their section.
  ['gallery', 'Components', 'Explore BBB design foundations, editable React components, and complete interface patterns.'],
  ['foundations', 'Foundations', 'The choices behind BBB: color, type, spacing, theming, and interaction.'],
  ['components', 'Components', 'Editable React components with thoughtful defaults and real interactions.'],
  ['patterns', 'Patterns', 'BBB components composed into complete screens, flows, and landing pages.'],
  ['getting-started', 'Get started', 'Set up BBB in your React app, add components, and make the source your own.'],
  ['themes', 'Theme studio', 'Make BBB your own: choose a few colors, shape, and type, then see the whole site in your theme.'],
  ['components/button', 'Button', 'Use the BBB Button component: examples, installation, variants, accessibility, and API reference.'],
  ...['button-group', 'toggle', 'toggle-group', 'input-group', 'collapsible', 'drawer', 'hover-card', 'navigation-menu', 'separator', 'native-select', 'select', 'dialog', 'table', 'calendar', 'file-upload'].map(id => {
    const title = id[0].toUpperCase() + id.slice(1).replaceAll('-', ' ')
    return [`components/${id}`, title, `Use the BBB ${title} component: examples, installation, accessibility, and API reference.`]
  }),
]) {
  const target = resolve(projectRoot, `dist/${page}.html`)
  await mkdir(dirname(target), { recursive: true })
  await writeFile(target, html.replace(/<title>.*?<\/title>/, `<title>${title} · BBB design system</title>`)
    .replace(/(name="description"\s+content=")[^"]*(")/, `$1${description}$2`))
}
