// @prometheus 0.2.0

/**
 * Portable Prometheus theme extensions.
 *
 * Values live in this item’s `cssVars` and `css` (installed into the consumer CSS).
 * `--hover` / `--hover-light` derive from the host `--foreground` so Fluid Hover
 * and controls adopt the consumer palette without this app’s globals.css.
 */
export const themeTokens = {
  hover: "bg-hover",
  hoverLight: "bg-hover-light",
  active: "bg-active",
  selected: "bg-selected",
} as const

/**
 * Opt-in light-mode palettes. Default keeps the standard umber-on-paper tokens.
 * Apply `data-palette="paper"` to `<html>` (or a scoped container) for the
 * Kanso-inspired warm archival paper and sumi ink light palette. Dark mode
 * stays unchanged.
 */
export const themePalettes = ["default", "paper"] as const

export type ThemePalette = (typeof themePalettes)[number]

export const themePaletteAttribute = "data-palette" as const

export const paperLightTokens = {
  "surface-1": "#f5f2eb",
  "surface-2": "#faf8f3",
  "surface-3": "#fdfcf8",
  "surface-4": "#ffffff",
  "surface-5": "#ffffff",
  "surface-6": "#ffffff",
  "surface-7": "#ffffff",
  "surface-8": "#ffffff",
  background: "#f5f2eb",
  foreground: "#1f1d1a",
  card: "#fdfcf8",
  "card-foreground": "#1f1d1a",
  popover: "#fdfcf8",
  "popover-foreground": "#1f1d1a",
  primary: "#2b2622",
  "primary-foreground": "#fbf9f4",
  "button-primary": "#221f1c",
  "button-primary-foreground": "#fbf9f4",
  secondary: "#eae5dc",
  "secondary-foreground": "#1f1d1a",
  muted: "#eae5dc",
  "muted-foreground": "#5f5950",
  accent: "#eae5dc",
  "accent-foreground": "#1f1d1a",
  destructive: "#b43427",
  border: "#ddd7cb",
  input: "#cfc8ba",
  ring: "#2b2622",
  "chart-1": "#2b2622",
  "chart-2": "#4a6741",
  "chart-3": "#3e568a",
  "chart-4": "#8f5a38",
  "chart-5": "#6f685e",
  sidebar: "#f5f2eb",
  "sidebar-foreground": "#1f1d1a",
  "sidebar-primary": "#2b2622",
  "sidebar-primary-foreground": "#fbf9f4",
  "sidebar-accent": "#eae5dc",
  "sidebar-accent-foreground": "#1f1d1a",
  "sidebar-border": "#ddd7cb",
  "sidebar-ring": "#5f5950",
} as const
