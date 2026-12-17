import { useSyncExternalStore } from 'react'
import { brandPresets, brandTokens } from '../../foundations/brands'
import type { BrandPreset, ThemeTokens } from '../../foundations/brands'
import { brandFromSeeds, defaultSeeds, isFontId, isHexColor, noOverrides, themeFonts } from '../../foundations/themeSeeds'
import type { FontId, ThemeOverrides, ThemeSeeds } from '../../foundations/themeSeeds'
import { validateBrand } from '../../foundations/brandValidation'

/** A theme made in the studio. Saved in this browser; applied site-wide from the appearance menu. */
export type StudioTheme = { id: string; name: string; seeds: ThemeSeeds; overrides: ThemeOverrides }

export type Starter = { id: string; name: string; description: string; seeds: ThemeSeeds }
const outcomes = { success: '#15803d', warning: '#a16207', danger: '#cf2626' }
export const starters: Starter[] = [
  { id: 'periwinkle', name: 'Periwinkle', description: 'Calm violet-blue on cool mist.',
    seeds: { ...defaultSeeds, ...outcomes, accent: '#555de3', support: '#007785', neutral: 'tinted', roundness: 1.15 } },
  { id: 'forest', name: 'Forest', description: 'Deep green, warm paper, a bookish serif.',
    seeds: { ...defaultSeeds, ...outcomes, accent: '#2f6b4f', support: '#2b6cb0', neutral: 'warm', roundness: 0.8, headingFont: 'fraunces', bodyFont: 'dm-sans' } },
  { id: 'ember', name: 'Ember', description: 'Bright vermilion with warm greys.',
    seeds: { ...defaultSeeds, ...outcomes, accent: '#e4572e', support: '#1d6fa3', neutral: 'warm', roundness: 1.25, headingFont: 'bricolage', bodyFont: 'onest' } },
  { id: 'ocean', name: 'Ocean', description: 'Teal and indigo, crisp and cool.',
    seeds: { ...defaultSeeds, ...outcomes, accent: '#0e7490', support: '#4f46e5', neutral: 'cool', roundness: 0.9, headingFont: 'space-grotesk', bodyFont: 'dm-sans' } },
  { id: 'grape', name: 'Grape', description: 'Rich violet with tinted neutrals.',
    seeds: { ...defaultSeeds, ...outcomes, accent: '#7c3aed', support: '#0891b2', neutral: 'tinted', roundness: 1.4 } },
  { id: 'rose', name: 'Rose', description: 'Playful pink, very round.',
    seeds: { ...defaultSeeds, ...outcomes, accent: '#db2777', support: '#2563eb', neutral: 'warm', roundness: 1.8, headingFont: 'bricolage', bodyFont: 'dm-sans' } },
  { id: 'citrus', name: 'Citrus', description: 'Sunny yellow with dark text on its buttons.',
    seeds: { ...defaultSeeds, ...outcomes, accent: '#f5c518', support: '#0f766e', neutral: 'warm', roundness: 1, headingFont: 'space-grotesk', bodyFont: 'onest' } },
  { id: 'graphite', name: 'Graphite', description: 'Square, monochrome, editorial.',
    seeds: { ...defaultSeeds, ...outcomes, accent: '#27272a', support: '#2563eb', neutral: 'pure', roundness: 0.3, headingFont: 'literata', bodyFont: 'system' } },
]

/* ---------- storage ---------- */
const storageKey = 'bbb-themes-v1'
const record = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object' && !Array.isArray(value)
const tokenMap = (value: unknown): ThemeTokens => record(value)
  ? Object.fromEntries(Object.entries(value).filter(([key, v]) => key.startsWith('--bbb-') && typeof v === 'string')) as ThemeTokens
  : {}

/** Accepts anything; keeps what makes a usable theme. Storage and shared links are untrusted. */
export function readTheme(value: unknown): StudioTheme | null {
  if (!record(value) || typeof value.id !== 'string' || !/^my-[a-z0-9-]+$/.test(value.id) || typeof value.name !== 'string') return null
  const seeds = record(value.seeds) ? value.seeds : {}
  const color = (key: 'accent' | 'support' | 'success' | 'warning' | 'danger') =>
    typeof seeds[key] === 'string' && isHexColor(seeds[key]) ? seeds[key] : defaultSeeds[key]
  const overrides = record(value.overrides) ? value.overrides : {}
  const theme: StudioTheme = {
    id: value.id,
    name: value.name.trim().slice(0, 60) || 'Untitled theme',
    seeds: {
      accent: color('accent'), support: color('support'), success: color('success'), warning: color('warning'), danger: color('danger'),
      neutral: ['pure', 'cool', 'warm', 'tinted'].includes(seeds.neutral as string) ? seeds.neutral as ThemeSeeds['neutral'] : 'pure',
      roundness: typeof seeds.roundness === 'number' && Number.isFinite(seeds.roundness) ? Math.min(2, Math.max(0, seeds.roundness)) : 1,
      headingFont: isFontId(seeds.headingFont) ? seeds.headingFont : defaultSeeds.headingFont,
      bodyFont: isFontId(seeds.bodyFont) ? seeds.bodyFont : defaultSeeds.bodyFont,
    },
    overrides: { tokens: tokenMap(overrides.tokens), light: tokenMap(overrides.light), dark: tokenMap(overrides.dark) },
  }
  // Hand-set tokens that no longer validate are dropped rather than breaking the site.
  if (validateBrand(themePreset(theme)).length) theme.overrides = noOverrides()
  return theme
}

function load(): StudioTheme[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]')
    return Array.isArray(saved) ? saved.map(readTheme).filter((theme): theme is StudioTheme => theme !== null) : []
  } catch { return [] }
}
// Read on first use, once every helper in this module exists.
let themes: StudioTheme[] | undefined
const empty: StudioTheme[] = []
function current() { return typeof window === 'undefined' ? empty : (themes ??= load()) }
const listeners = new Set<() => void>()
function emit() { for (const listener of listeners) listener() }
function subscribe(listener: () => void) {
  listeners.add(listener)
  // Another tab saved its themes: pick them up here too.
  const sync = (event: StorageEvent) => { if (event.key === storageKey) { themes = load(); emit() } }
  window.addEventListener('storage', sync)
  return () => { listeners.delete(listener); window.removeEventListener('storage', sync) }
}
export function saveThemes(next: StudioTheme[]) {
  themes = next
  try { localStorage.setItem(storageKey, JSON.stringify(next)) } catch { /* Themes still work for this visit. */ }
  emit()
}
export function useThemes() { return useSyncExternalStore(subscribe, current, () => empty) }
export function newThemeId() { return `my-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}` }

/* ---------- presets ---------- */
const presetCache = new WeakMap<StudioTheme, BrandPreset>()
export function themePreset(theme: StudioTheme): BrandPreset {
  let preset = presetCache.get(theme)
  if (!preset) {
    preset = brandFromSeeds(theme)
    presetCache.set(theme, preset)
  }
  return preset
}
export const builtInThemes = [
  { id: 'bbb', name: 'BBB', description: 'Neutral ink on white.' },
  { id: 'soft', name: 'Soft', description: 'Periwinkle on cool mist.' },
] as const
/** The appearance menu stores a built-in brand ID or a studio theme ID; unknown IDs fall back to BBB. */
export function resolveBrand(id: string, saved: StudioTheme[]): BrandPreset {
  if (id === 'soft') return brandPresets.soft
  const theme = saved.find(entry => entry.id === id)
  return theme ? themePreset(theme) : brandPresets.bbb
}

/** Load a theme's web fonts once, from the same provider as the site's own fonts. */
export function loadThemeFonts(seeds: ThemeSeeds) {
  if (typeof document === 'undefined') return
  for (const id of new Set([seeds.headingFont, seeds.bodyFont])) {
    const font: { label: string; google?: string } = themeFonts[id]
    if (!font.google || document.querySelector(`link[data-bbb-font="${id}"]`)) continue
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = `https://fonts.googleapis.com/css2?family=${font.google}&display=swap`
    link.dataset.bbbFont = id
    document.head.append(link)
  }
}

/* ---------- sharing ---------- */
export function shareCode(theme: StudioTheme) {
  const json = JSON.stringify({ name: theme.name, seeds: theme.seeds, overrides: theme.overrides })
  return btoa(String.fromCharCode(...new TextEncoder().encode(json))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}
export function readShareCode(code: string): StudioTheme | null {
  try {
    const bytes = Uint8Array.from(atob(code.replace(/-/g, '+').replace(/_/g, '/')), ch => ch.charCodeAt(0))
    const value: unknown = JSON.parse(new TextDecoder().decode(bytes))
    return record(value) ? readTheme({ ...value, id: newThemeId() }) : null
  } catch { return null }
}

/* ---------- moving presets in and out ---------- */
const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').replace(/^(\d)/, 't-$1') || 'my-theme'
/** The preset other apps import: named after the theme rather than its local ID. */
export function exportPreset(theme: StudioTheme) {
  return brandFromSeeds({ ...theme, id: slug(theme.name) })
}
/**
 * A preset from elsewhere becomes a studio theme. The seeds that reproduce it most closely are
 * worked out first; every token that still differs is kept as a hand-set value, so nothing is lost.
 */
export function themeFromPreset(preset: BrandPreset): StudioTheme {
  const light = brandTokens(preset, 'light')
  const pick = (token: keyof ThemeTokens, fallback: string) => {
    const value = light[token]
    return value && isHexColor(value) ? value.toLowerCase() : fallback
  }
  const font = (token: keyof ThemeTokens, fallback: FontId) =>
    (Object.keys(themeFonts) as FontId[]).find(id => themeFonts[id].family === preset.tokens[token]) ?? fallback
  const radius = Number.parseFloat(preset.tokens['--bbb-radius-md'] ?? '')
  const base: ThemeSeeds = {
    ...defaultSeeds,
    accent: pick('--bbb-brand-accent', defaultSeeds.accent),
    support: pick('--bbb-brand-support', defaultSeeds.support),
    success: pick('--bbb-color-success', defaultSeeds.success),
    warning: pick('--bbb-color-warning', defaultSeeds.warning),
    danger: pick('--bbb-color-danger', defaultSeeds.danger),
    roundness: Number.isFinite(radius) && preset.tokens['--bbb-radius-md']?.endsWith('rem') ? Math.min(2, Math.max(0, Math.round(radius / 0.875 * 100) / 100)) : 1,
    headingFont: font('--bbb-font-heading', defaultSeeds.headingFont),
    bodyFont: font('--bbb-font-sans', defaultSeeds.bodyFont),
  }
  const differing = (from: ThemeTokens, to: ThemeTokens) =>
    Object.fromEntries(Object.entries(to).filter(([key, value]) => from[key as keyof ThemeTokens] !== value)) as ThemeTokens
  const candidates = (['pure', 'cool', 'warm', 'tinted'] as const).map(neutral => {
    const seeds = { ...base, neutral }
    const generated = brandFromSeeds({ id: 'import', name: preset.name, seeds })
    const overrides = {
      tokens: differing(generated.tokens, preset.tokens),
      light: differing(generated.modes.light, preset.modes.light),
      dark: differing(generated.modes.dark, preset.modes.dark),
    }
    return { seeds, overrides, size: Object.keys(overrides.tokens).length + Object.keys(overrides.light).length + Object.keys(overrides.dark).length }
  })
  const best = candidates.reduce((a, b) => b.size < a.size ? b : a)
  return { id: newThemeId(), name: preset.name, seeds: best.seeds, overrides: best.overrides }
}

/** Built-in brands, then this browser's studio themes. */
export function useBrandOptions() {
  const themes = useThemes()
  return [
    ...builtInThemes.map(theme => ({ id: theme.id, label: theme.id === 'bbb' ? 'BBB · neutral' : 'Soft · periwinkle' })),
    ...themes.map(theme => ({ id: theme.id, label: `${theme.name} · yours` })),
  ]
}
