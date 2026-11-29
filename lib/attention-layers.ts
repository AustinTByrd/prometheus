import { duration } from "@/lib/motion"
import { SURFACE_OFFSET, SURFACE_SHADOW_LEVEL } from "@/lib/surface-classes"

export type AttentionLayerId = "canvas" | "tooltip" | "drawer" | "dialog"

export type AttentionLayerSpec = {
  id: AttentionLayerId
  step: number
  label: string
  shortLabel: string
  surfaceLevel: number
  offset: number
  offsetLabel: string
  shadowLevel: number
  shadowLabel: string
  zIndex: string
  backdrop: string
  focus: string
  focusBackdropSummary: string
  motion: string
  guidance: string
  components: readonly { label: string; href: string }[]
}

export const ATTENTION_LAYERS: readonly AttentionLayerSpec[] = [
  {
    id: "canvas",
    step: 1,
    label: "Base canvas",
    shortLabel: "1 Canvas",
    surfaceLevel: 1,
    offset: 0,
    offsetLabel: "0",
    shadowLevel: 1,
    shadowLabel: "none",
    zIndex: "z-0",
    backdrop: "None",
    focus: "Free on page",
    focusBackdropSummary: "Free · no backdrop",
    motion: "Resting",
    guidance:
      "The ground plane holds persistent content. Resting cards step to surface-2 without competing for attention.",
    components: [{ label: "Elevated", href: "/component/elevated" }],
  },
  {
    id: "tooltip",
    step: 2,
    label: "Hover & tooltip",
    shortLabel: "2 Tooltip",
    surfaceLevel: 1 + SURFACE_OFFSET.tooltip,
    offset: SURFACE_OFFSET.tooltip,
    offsetLabel: `+${SURFACE_OFFSET.tooltip}`,
    shadowLevel: SURFACE_SHADOW_LEVEL.tooltip,
    shadowLabel: `shadow-surface-${SURFACE_SHADOW_LEVEL.tooltip}`,
    zIndex: "z-50",
    backdrop: "None",
    focus: "Stays on trigger",
    focusBackdropSummary: "Trigger · no backdrop",
    motion: `duration.instant (${duration.instant}ms)`,
    guidance:
      "Clarifies an icon, shortcut, or truncated value beside its anchor. The canvas stays full-opacity and interactive.",
    components: [
      { label: "Tooltip", href: "/component/tooltip" },
      { label: "Menu", href: "/component/menu" },
    ],
  },
  {
    id: "drawer",
    step: 3,
    label: "Non-modal drawer",
    shortLabel: "3 Drawer",
    surfaceLevel: 1 + SURFACE_OFFSET.dialog,
    offset: SURFACE_OFFSET.dialog,
    offsetLabel: `+${SURFACE_OFFSET.dialog}`,
    shadowLevel: SURFACE_SHADOW_LEVEL.dialog,
    shadowLabel: `shadow-surface-${SURFACE_SHADOW_LEVEL.dialog}`,
    zIndex: "z-50",
    backdrop: "Soft dim",
    focus: "Split beside",
    focusBackdropSummary: "Beside · soft dim",
    motion: "ease.enter (320ms)",
    guidance:
      "Slides beside the workspace to inspect or compare details. Underlying items soften slightly without blocking selection.",
    components: [
      { label: "Drawer", href: "/component/drawer" },
      { label: "Sheet", href: "/component/sheet" },
    ],
  },
  {
    id: "dialog",
    step: 4,
    label: "Modal dialog",
    shortLabel: "4 Dialog",
    surfaceLevel: 1 + SURFACE_OFFSET.dialog,
    offset: SURFACE_OFFSET.dialog,
    offsetLabel: `+${SURFACE_OFFSET.dialog}`,
    shadowLevel: SURFACE_SHADOW_LEVEL.dialog,
    shadowLabel: `shadow-surface-${SURFACE_SHADOW_LEVEL.dialog}`,
    zIndex: "z-50",
    backdrop: "Scrim + blur",
    focus: "Trapped inside",
    focusBackdropSummary: "Trapped · scrim + blur",
    motion: `ease.enter (${duration.fast}ms)`,
    guidance:
      "Isolates a decision in the center of the viewport. The backdrop scrim makes the canvas inert until you confirm or dismiss.",
    components: [{ label: "Dialog", href: "/component/dialog" }],
  },
] as const

export function getAttentionLayer(id: AttentionLayerId): AttentionLayerSpec {
  return ATTENTION_LAYERS.find((layer) => layer.id === id) ?? ATTENTION_LAYERS[0]
}
