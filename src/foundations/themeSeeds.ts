import { bbbBrand, createBrand } from './brands'
import type { BrandPreset, ThemeTokens } from './brands'

/**
 * A theme from a handful of choices. Every color family, in both modes, is
 * derived from these seeds in OKLCH, then nudged until its WCAG pairings pass.
 */
export type NeutralTone = 'pure' | 'cool' | 'warm' | 'tinted'
/** The sidebar: the app chrome (match), a soft accent tint, a dark panel, or the accent itself. */
export type SidebarStyle = 'match' | 'tinted' | 'dark' | 'accent'
export type ThemeSeeds = {
  accent: string
  support: string
  neutral: NeutralTone
  /** How much the greys lean toward their tone, from 0 (nearly grey) to 1 (clearly colored paper). */
  tint: number
  sidebar: SidebarStyle
  success: string
  warning: string
  danger: string
  /** Corner rounding: 0 is square, 1 is the BBB default, 2 is twice as round. */
  roundness: number
  headingFont: FontId
  bodyFont: FontId
}

export type FontId = keyof typeof themeFonts
/** `google` names the Google Fonts family to load; the others ship with the site or the system. */
export const themeFonts = {
  onest: { label: 'Onest', family: "'Onest', system-ui, sans-serif" },
  parkinsans: { label: 'Parkinsans', family: "'Parkinsans', system-ui, sans-serif" },
  'dm-sans': { label: 'DM Sans', family: "'DM Sans', system-ui, sans-serif", google: 'DM+Sans:opsz,wght@9..40,400..700' },
  'space-grotesk': { label: 'Space Grotesk', family: "'Space Grotesk', system-ui, sans-serif", google: 'Space+Grotesk:wght@400..700' },
  bricolage: { label: 'Bricolage Grotesque', family: "'Bricolage Grotesque', system-ui, sans-serif", google: 'Bricolage+Grotesque:opsz,wght@12..96,400..700' },
  fraunces: { label: 'Fraunces', family: "'Fraunces', Georgia, serif", google: 'Fraunces:opsz,wght@9..144,400..700' },
  literata: { label: 'Literata', family: "'Literata', Georgia, serif", google: 'Literata:opsz,wght@7..72,400..700' },
  'martian-mono': { label: 'Martian Mono', family: "'Martian Mono', ui-monospace, monospace" },
  system: { label: 'System UI', family: "system-ui, -apple-system, 'Segoe UI', sans-serif" },
  georgia: { label: 'Georgia', family: "Georgia, 'Times New Roman', serif" },
} satisfies Record<string, { label: string; family: string; google?: string }>
export const isFontId = (value: unknown): value is FontId => typeof value === 'string' && value in themeFonts

export const defaultSeeds: ThemeSeeds = {
  accent: '#18181b', support: '#2563eb', neutral: 'pure', tint: 0.2, sidebar: 'match',
  success: '#15803d', warning: '#a16207', danger: '#cf2626',
  roundness: 1, headingFont: 'parkinsans', bodyFont: 'onest',
}

/* ---------- OKLCH ---------- */
type Lch = { l: number; c: number; h: number }
type Rgb = [number, number, number]
const toLinear = (v: number) => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
const toGamma = (v: number) => v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055

export function isHexColor(value: string) { return /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value.trim()) }
function hexToRgb(hex: string): Rgb {
  let value = hex.trim().replace('#', '')
  if (value.length === 3) value = [...value].map(ch => ch + ch).join('')
  return [0, 2, 4].map(i => toLinear(parseInt(value.slice(i, i + 2), 16) / 255)) as Rgb
}
function rgbToHex(rgb: Rgb) {
  return '#' + rgb.map(v => Math.round(Math.min(1, Math.max(0, toGamma(v))) * 255).toString(16).padStart(2, '0')).join('')
}
function toLch([r, g, b]: Rgb): Lch {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  return { l: L, c: Math.hypot(A, B), h: ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360 }
}
function fromLch({ l: L, c, h }: Lch): Rgb {
  const A = c * Math.cos((h * Math.PI) / 180), B = c * Math.sin((h * Math.PI) / 180)
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ]
}
const inGamut = (rgb: Rgb) => rgb.every(v => v >= -1e-4 && v <= 1 + 1e-4)
/** Out-of-gamut colors keep their lightness and hue and lose chroma. */
function hex(color: Lch) {
  const l = Math.min(1, Math.max(0, color.l))
  let lo = 0, hi = color.c
  if (inGamut(fromLch({ ...color, l }))) return rgbToHex(fromLch({ ...color, l }))
  for (let i = 0; i < 20; i++) {
    const mid = (lo + hi) / 2
    if (inGamut(fromLch({ l, c: mid, h: color.h }))) lo = mid; else hi = mid
  }
  return rgbToHex(fromLch({ l, c: lo, h: color.h }))
}
function luminance(hexColor: string) {
  const [r, g, b] = hexToRgb(hexColor)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
export function contrast(a: string, b: string) {
  const x = luminance(a), y = luminance(b)
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}
/** Move a color's lightness, darker or lighter, until it reaches `minimum` against every background. */
function separate(color: Lch, backgrounds: string[], minimum: number, direction: -1 | 1): Lch {
  let next = { ...color }
  for (let i = 0; i < 100 && backgrounds.some(bg => contrast(hex(next), bg) < minimum); i++) {
    next = { ...next, l: Math.min(1, Math.max(0, next.l + direction * 0.01)) }
  }
  return next
}
const shift = (color: Lch, l: number, c = color.c): Lch => ({ ...color, l: Math.min(0.99, Math.max(0.02, color.l + l)), c })
const at = (color: Lch, l: number, chroma: number): Lch => ({ l, c: Math.min(color.c, chroma), h: color.h })

/* ---------- palette ---------- */
function neutralFor(tone: NeutralTone, accent: Lch, tint: number) {
  const c = 0.004 + Math.min(1, Math.max(0, tint)) * 0.04
  if (tone === 'cool') return { h: 250, c }
  if (tone === 'warm') return { h: 75, c }
  if (tone === 'tinted') return { h: accent.h, c: Math.min(c, accent.c * 0.5) }
  return { h: 0, c: 0 }
}

function palette(seeds: ThemeSeeds, mode: 'light' | 'dark'): ThemeTokens {
  const accent = toLch(hexToRgb(seeds.accent))
  const support = toLch(hexToRgb(seeds.support))
  const success = toLch(hexToRgb(seeds.success))
  const warning = toLch(hexToRgb(seeds.warning))
  const danger = toLch(hexToRgb(seeds.danger))
  const tone = neutralFor(seeds.neutral, accent, seeds.tint)
  const n = (l: number, scale = 1) => hex({ l, c: Math.min(tone.c * scale, 0.05), h: tone.h })
  const dark = mode === 'dark'
  const away: -1 | 1 = dark ? 1 : -1 // foregrounds move this way to gain contrast

  const surfaces = dark ? {
    paper: n(0.165, 1.2), canvas: n(0.19, 1.2), surface: n(0.215, 1.2), muted: n(0.255, 1.2), inset: n(0.18, 1.2),
    thumb: n(0.34), skeleton: n(0.26), text: n(0.96, 0.4), secondary: n(0.85, 0.8), mutedText: n(0.74, 0.8),
    border: n(0.28, 1.2), borderStrong: n(0.52), field: n(0.235, 1.2), fieldHover: n(0.265, 1.2),
    fieldHoverBorder: n(0.42), outline: n(0.33), outlineHover: n(0.52),
  } : {
    paper: n(0.962), canvas: n(0.985, 0.5), surface: '#ffffff', muted: n(0.955), inset: n(0.985, 0.5),
    thumb: '#ffffff', skeleton: n(0.93), text: n(0.21, 2.5), secondary: n(0.45, 2), mutedText: n(0.52, 2),
    border: n(0.915), borderStrong: n(0.64, 2), field: n(0.955), fieldHover: n(0.93),
    fieldHoverBorder: n(0.87), outline: n(0.87), outlineHover: n(0.72, 1.5),
  }
  const mutedText = hex(separate(toLch(hexToRgb(surfaces.mutedText)), [surfaces.field, surfaces.canvas], 4.6, away))
  const secondary = hex(separate(toLch(hexToRgb(surfaces.secondary)), [surfaces.surface, surfaces.muted], 4.6, away))

  // Accent: the seed in light mode; lifted to a readable tone in dark mode.
  const accentBase = dark ? at(accent, Math.max(accent.l, 0.72), 0.17) : accent
  const darkInk = hex({ l: 0.2, c: Math.min(accent.c * 0.3, 0.05), h: accent.h })
  const onAccent = contrast(hex(accentBase), '#ffffff') >= contrast(hex(accentBase), darkInk) ? '#ffffff' : darkInk
  const fromText: -1 | 1 = onAccent === '#ffffff' ? -1 : 1 // fills move away from their text
  const accentFill = separate(accentBase, [onAccent], 4.6, fromText)
  const accentHover = separate(shift(accentFill, fromText * 0.05), [onAccent], 4.6, fromText)
  const accentPressed = separate(shift(accentFill, fromText * 0.1), [onAccent], 4.6, fromText)
  const accentSubtle = dark ? at(accent, 0.31, Math.min(accent.c * 0.45, 0.08)) : at(accent, 0.945, Math.min(accent.c * 0.3, 0.05))
  const accentSubtleHover = shift(accentSubtle, dark ? 0.05 : -0.035)
  const accentText = separate(dark ? shift(accentBase, 0.04) : accentBase, [hex(accentSubtle), hex(accentSubtleHover)], 4.6, away)
  const focus = separate(accentText, [surfaces.surface, surfaces.field], 3.2, away)
  const tint = dark ? at(accent, 0.25, Math.min(accent.c * 0.25, 0.04)) : at(accent, 0.952, Math.min(accent.c * 0.25, 0.035))

  // Support: information and selected navigation.
  const supportBase = dark ? at(support, Math.max(support.l, 0.74), 0.15) : support
  const supportSubtle = dark ? at(support, 0.29, Math.min(support.c * 0.4, 0.07)) : at(support, 0.962, Math.min(support.c * 0.25, 0.04))
  const supportSubtleHover = shift(supportSubtle, dark ? 0.05 : -0.035)
  const supportHover = separate(shift(supportBase, away * 0.04), [hex(supportSubtle), hex(supportSubtleHover)], 4.6, away)
  const supportPressed = shift(supportHover, away * 0.05)

  // Outcomes: readable on their own soft surface.
  const outcome = (seed: Lch, darkL: number) => {
    const subtle = dark ? at(seed, 0.27, Math.min(seed.c * 0.35, 0.06)) : at(seed, 0.968, Math.min(seed.c * 0.25, 0.04))
    const base = dark ? at(seed, Math.max(seed.l, darkL), 0.17) : seed
    return { subtle: hex(subtle), color: separate(base, [hex(subtle), surfaces.surface], 4.6, away) }
  }
  const ok = outcome(success, 0.78), warn = outcome(warning, 0.84), bad = outcome(danger, 0.7)
  const onDanger = dark ? hex({ l: 0.2, c: 0.04, h: danger.h }) : '#ffffff'
  const dangerFill = separate(bad.color, [onDanger, bad.subtle], 4.6, away)
  const dangerHover = separate(shift(dangerFill, away * 0.05), [onDanger], 4.6, away)
  const dangerPressed = separate(shift(dangerFill, away * 0.1), [onDanger], 4.6, away)

  return {
    ...sidebarFamily(seeds.sidebar, mode, accent, tone, hex(accentFill)),
    // A matching sidebar keeps the everyday roles; only an accent too light to read as text there changes.
    ...(seeds.sidebar === 'match' && [surfaces.surface, surfaces.muted, surfaces.paper].some(bg => contrast(hex(accentFill), bg) < 4.6) ? {
      '--bbb-color-sidebar-accent': hex(accentText),
      '--bbb-color-sidebar-on-accent': contrast(hex(accentText), '#ffffff') >= contrast(hex(accentText), darkInk) ? '#ffffff' : darkInk,
    } : {}),
    '--bbb-brand-ink': surfaces.text,
    '--bbb-brand-accent': hex(accentFill),
    '--bbb-brand-support': hex(supportBase),
    '--bbb-brand-tint': hex(tint),
    '--bbb-brand-paper': surfaces.paper,
    '--bbb-color-canvas': surfaces.canvas,
    '--bbb-color-surface': surfaces.surface,
    '--bbb-color-surface-muted': surfaces.muted,
    '--bbb-color-surface-inset': surfaces.inset,
    '--bbb-color-surface-glass': `color-mix(in srgb, ${surfaces.canvas} ${dark ? 92 : 88}%, transparent)`,
    '--bbb-color-thumb': surfaces.thumb,
    '--bbb-color-skeleton': surfaces.skeleton,
    '--bbb-color-text-secondary': secondary,
    '--bbb-color-text-muted': mutedText,
    '--bbb-color-border': surfaces.border,
    '--bbb-color-border-strong': surfaces.borderStrong,
    '--bbb-color-field-surface': surfaces.field,
    '--bbb-color-field-hover-surface': surfaces.fieldHover,
    '--bbb-color-field-hover-border': surfaces.fieldHoverBorder,
    '--bbb-color-field-outline': surfaces.outline,
    '--bbb-color-field-outline-hover': surfaces.outlineHover,
    '--bbb-color-accent-hover': hex(accentHover),
    '--bbb-color-accent-pressed': hex(accentPressed),
    '--bbb-color-accent-text': hex(accentText),
    '--bbb-color-accent-subtle': hex(accentSubtle),
    '--bbb-color-accent-subtle-hover': hex(accentSubtleHover),
    '--bbb-color-on-accent': onAccent,
    '--bbb-color-focus': hex(focus),
    '--bbb-color-supporting-hover': hex(supportHover),
    '--bbb-color-supporting-pressed': hex(supportPressed),
    '--bbb-color-supporting-subtle': hex(supportSubtle),
    '--bbb-color-supporting-subtle-hover': hex(supportSubtleHover),
    '--bbb-color-success': hex(ok.color),
    '--bbb-color-success-subtle': ok.subtle,
    '--bbb-color-warning': hex(warn.color),
    '--bbb-color-warning-subtle': warn.subtle,
    '--bbb-color-danger': hex(dangerFill),
    '--bbb-color-danger-hover': hex(dangerHover),
    '--bbb-color-danger-pressed': hex(dangerPressed),
    '--bbb-color-danger-subtle': bad.subtle,
    '--bbb-color-danger-text': hex(dangerFill),
    '--bbb-color-on-danger': onDanger,
  }
}

/**
 * The sidebar family from its background: text that reads on it, a raised current item and a
 * hover step, an edge, and an accent with its own text. Every pairing is separated to pass.
 */
function sidebarFamily(style: SidebarStyle, mode: 'light' | 'dark', accent: Lch, tone: { h: number; c: number }, accentFill: string): ThemeTokens {
  if (style === 'match') return {}
  const dark = mode === 'dark'
  // Oranges and yellows read far more saturated than blues at the same chroma: wash them out further.
  const warmth = accent.h > 30 && accent.h < 115 ? 0.55 : 1
  const bgBase: Lch = style === 'tinted'
    ? (dark ? at(accent, 0.24, Math.min(accent.c * 0.45, 0.07) * warmth) : at(accent, 0.92, Math.min(accent.c * 0.35, 0.06) * warmth))
    : style === 'dark'
    ? { l: dark ? 0.12 : 0.21, c: Math.min(tone.c * 1.5, 0.03), h: tone.h }
    // A deep shade of the accent: a bright accent as a whole panel reads as neon, and pale text needs depth.
    : (dark ? at(accent, 0.36, Math.min(accent.c, 0.12)) : at(accent, Math.min(toLch(hexToRgb(accentFill)).l, 0.44), Math.min(accent.c, 0.13)))
  const darkInk = hex({ l: 0.18, c: Math.min(bgBase.c * 0.3, 0.03), h: bgBase.h })
  const paleInk = hex({ l: 0.97, c: Math.min(bgBase.c * 0.15, 0.01), h: bgBase.h })
  const lightText = contrast(hex(bgBase), paleInk) >= contrast(hex(bgBase), darkInk)
  const text = lightText ? paleInk : darkInk
  const away: -1 | 1 = lightText ? -1 : 1 // backgrounds move this way to gain contrast with the text
  const toward: -1 | 1 = lightText ? 1 : -1 // quieter text moves this way
  const bg = separate(bgBase, [text], 7, away)
  const raisedL = bg.l < 0.4 ? bg.l + 0.08 : bg.l > 0.85 ? Math.min(0.99, bg.l + 0.05) : bg.l + away * 0.07
  const raised = separate({ ...bg, l: raisedL }, [text], 4.6, away)
  const hover = separate({ ...bg, l: (bg.l + raised.l) / 2 }, [text], 4.6, away)
  const surfaces = [hex(bg), hex(raised), hex(hover)]
  const quiet = (mix: number) => hex(separate({ l: bg.l + (toLch(hexToRgb(text)).l - bg.l) * mix, c: bg.c * 0.4, h: bg.h }, surfaces, 4.6, toward))
  const border = shift(bg, toward * 0.1)
  // Accent inside the sidebar: the brand accent where it reads, the text color on an accent sidebar.
  let sideAccent = style === 'accent' ? toLch(hexToRgb(text)) : separate(dark ? at(accent, Math.max(accent.l, 0.75), 0.17) : accent, surfaces, 4.6, toward)
  const onCandidates = [paleInk, darkInk, hex(bg)]
  let onAccent = style === 'accent' ? hex(bg) : onCandidates.reduce((a, b) => contrast(hex(sideAccent), b) > contrast(hex(sideAccent), a) ? b : a)
  if (contrast(hex(sideAccent), onAccent) < 4.6) {
    sideAccent = separate(sideAccent, [onAccent], 4.6, onAccent === paleInk ? -1 : 1)
    if (surfaces.some(surface => contrast(hex(sideAccent), surface) < 4.6)) { sideAccent = toLch(hexToRgb(text)); onAccent = hex(bg) }
  }
  return {
    '--bbb-color-sidebar': hex(bg),
    '--bbb-color-sidebar-text': text,
    '--bbb-color-sidebar-text-secondary': quiet(0.8),
    '--bbb-color-sidebar-text-muted': quiet(0.68),
    '--bbb-color-sidebar-raised': hex(raised),
    '--bbb-color-sidebar-hover': hex(hover),
    '--bbb-color-sidebar-field': hex(hover),
    '--bbb-color-sidebar-border': hex(border),
    '--bbb-color-sidebar-accent': hex(sideAccent),
    '--bbb-color-sidebar-on-accent': onAccent,
    '--bbb-color-sidebar-focus': hex(sideAccent),
  }
}

const rem = (value: number) => `${Number(value.toFixed(4))}rem`
function shape(seeds: ThemeSeeds): ThemeTokens {
  const r = Math.min(2, Math.max(0, seeds.roundness))
  return {
    '--bbb-radius-sm': rem(0.625 * r),
    '--bbb-radius-md': rem(0.875 * r),
    '--bbb-radius-lg': rem(1.125 * r),
    '--bbb-radius-xl': rem(1.5 * r),
    '--bbb-choice-radius': rem(0.4375 * r),
    // Fully round pills only above the default; square themes get square search fields too.
    '--bbb-search-radius': r >= 1 ? 'var(--bbb-radius-full)' : 'var(--bbb-radius-md)',
    '--bbb-font-heading': themeFonts[seeds.headingFont].family,
    '--bbb-font-sans': themeFonts[seeds.bodyFont].family,
  }
}

export type ThemeOverrides = { tokens: ThemeTokens; light: ThemeTokens; dark: ThemeTokens }
export const noOverrides = (): ThemeOverrides => ({ tokens: {}, light: {}, dark: {} })

/** A complete brand preset: the BBB base, the generated families, then any hand-set tokens. */
export function brandFromSeeds(input: { id: string; name: string; seeds: ThemeSeeds; overrides?: ThemeOverrides }): BrandPreset {
  const overrides = input.overrides ?? noOverrides()
  return createBrand({
    id: input.id, name: input.name, extends: bbbBrand,
    // The identity stays BBB's; a theme changes colors, shape and type.
    logo: bbbBrand.logo,
    tokens: { ...shape(input.seeds), ...overrides.tokens },
    modes: {
      light: { ...palette(input.seeds, 'light'), ...overrides.light },
      dark: { ...palette(input.seeds, 'dark'), ...overrides.dark },
    },
  })
}
