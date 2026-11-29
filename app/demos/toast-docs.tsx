"use client"

import * as React from "react"
import {
  PlaygroundFigure,
  PlaygroundOptions,
  PlaygroundRow,
  PlaygroundStage,
} from "@/components/site/playground"
import { Button } from "@/components/ui/button"
import {
  Toaster,
  ToastProvider,
  toast,
  type ToastPosition,
  type ToastVariant,
} from "@/components/ui/toast"

type PositionContextValue = {
  position: ToastPosition
  setPosition: (position: ToastPosition) => void
}

const PositionContext = React.createContext<PositionContextValue | null>(null)

function usePosition() {
  const context = React.useContext(PositionContext)
  if (!context) throw new Error("Wrap the page in ToastDocsRoot.")
  return context
}

/** One provider and viewport for every demo on the page, so stacks never overlap. */
export function ToastDocsRoot({ children }: { children: React.ReactNode }) {
  const [position, setPosition] = React.useState<ToastPosition>("bottom-right")
  const value = React.useMemo(() => ({ position, setPosition }), [position])

  return (
    <ToastProvider>
      <PositionContext.Provider value={value}>
        {children}
      </PositionContext.Provider>
      <Toaster position={position} />
    </ToastProvider>
  )
}

const VARIANTS = [
  { value: "default", label: "Default" },
  { value: "success", label: "Success" },
  { value: "warning", label: "Warning" },
  { value: "destructive", label: "Destructive" },
] as const satisfies readonly { value: ToastVariant; label: string }[]

const TITLES: Record<ToastVariant, string> = {
  default: "Draft saved",
  success: "Invite sent",
  warning: "Storage almost full",
  destructive: "Couldn't publish",
}

const DESCRIPTIONS: Record<ToastVariant, string> = {
  default: "Your changes are stored in this browser.",
  success: "Ada will get an email with a link to join.",
  warning: "You have used 92% of your plan. Archive old projects to free space.",
  destructive: "The build failed on step 3. Check the logs and try again.",
}

const TOGGLES = [
  { value: "on", label: "On" },
  { value: "off", label: "Off" },
] as const

type Toggle = (typeof TOGGLES)[number]["value"]

export function ToastPlaygroundDemo() {
  const [variant, setVariant] = React.useState<ToastVariant>("success")
  const [description, setDescription] = React.useState<Toggle>("on")
  const [action, setAction] = React.useState<Toggle>("off")
  const [dismiss, setDismiss] = React.useState<Toggle>("on")

  const method = variant === "default" ? "toast" : `toast.${variant}`
  const options = [
    description === "on"
      ? `  description: "${DESCRIPTIONS[variant]}",`
      : null,
    action === "on"
      ? `  action: { label: "Undo", onClick: undo },`
      : null,
    dismiss === "off" ? "  dismissible: false," : null,
  ].filter(Boolean)
  const code = options.length
    ? `${method}("${TITLES[variant]}", {\n${options.join("\n")}\n})`
    : `${method}("${TITLES[variant]}")`

  function show() {
    const create = variant === "default" ? toast : toast[variant]
    create(TITLES[variant], {
      description: description === "on" ? DESCRIPTIONS[variant] : undefined,
      action:
        action === "on"
          ? { label: "Undo", onClick: () => toast("Undone") }
          : undefined,
      dismissible: dismiss === "on",
      duration: dismiss === "off" ? 4000 : undefined,
    })
  }

  return (
    <PlaygroundFigure code={code}>
      <PlaygroundStage className="min-h-40">
        <Button onClick={show} variant="primary">
          Show toast
        </Button>
        <Button onClick={() => toast.dismiss()} variant="ghost">
          Dismiss all
        </Button>
      </PlaygroundStage>
      <PlaygroundRow className="[&>span]:w-24" label="Variant">
        <PlaygroundOptions
          label="Variant"
          options={VARIANTS}
          value={variant}
          onValueChange={setVariant}
        />
      </PlaygroundRow>
      <PlaygroundRow className="[&>span]:w-24" label="Description">
        <PlaygroundOptions
          label="Description"
          options={TOGGLES}
          value={description}
          onValueChange={setDescription}
        />
      </PlaygroundRow>
      <PlaygroundRow className="[&>span]:w-24" label="Action">
        <PlaygroundOptions
          label="Action"
          options={TOGGLES}
          value={action}
          onValueChange={setAction}
        />
      </PlaygroundRow>
      <PlaygroundRow className="[&>span]:w-24" label="Dismiss">
        <PlaygroundOptions
          label="Dismiss"
          options={TOGGLES}
          value={dismiss}
          onValueChange={setDismiss}
        />
      </PlaygroundRow>
    </PlaygroundFigure>
  )
}

export function ToastVariantsDemo() {
  return (
    <PlaygroundFigure
      code={`toast("Draft saved")
toast.success("Invite sent")
toast.warning("Storage almost full")
toast.destructive("Couldn't publish")`}
    >
      <PlaygroundStage>
        <Button onClick={() => toast("Draft saved")}>Default</Button>
        <Button onClick={() => toast.success("Invite sent")}>Success</Button>
        <Button onClick={() => toast.warning("Storage almost full")}>
          Warning
        </Button>
        <Button onClick={() => toast.destructive("Couldn't publish")}>
          Destructive
        </Button>
      </PlaygroundStage>
    </PlaygroundFigure>
  )
}

const STACK_TITLES = [
  "Message archived",
  "Label added",
  "Filter saved",
  "Thread muted",
  "Snoozed until tomorrow",
]

export function ToastStackDemo() {
  const count = React.useRef(0)

  function add() {
    const title = STACK_TITLES[count.current % STACK_TITLES.length]
    count.current += 1
    toast.success(title, { description: `Action ${count.current}`, duration: 0 })
  }

  return (
    <PlaygroundFigure
      code={`// duration: 0 keeps a toast until it is dismissed
toast.success("Message archived", { duration: 0 })`}
    >
      <PlaygroundStage>
        <Button onClick={add} variant="primary">
          Add a toast
        </Button>
        <Button onClick={() => toast.dismiss()} variant="ghost">
          Dismiss all
        </Button>
      </PlaygroundStage>
    </PlaygroundFigure>
  )
}

const POSITIONS = [
  { value: "top-left", label: "Top left" },
  { value: "top-center", label: "Top" },
  { value: "top-right", label: "Top right" },
  { value: "bottom-left", label: "Bottom left" },
  { value: "bottom-center", label: "Bottom" },
  { value: "bottom-right", label: "Bottom right" },
] as const satisfies readonly { value: ToastPosition; label: string }[]

export function ToastPositionDemo() {
  const { position, setPosition } = usePosition()

  return (
    <PlaygroundFigure
      code={`<Toaster position="${position}" />`}
    >
      <PlaygroundStage>
        <Button
          onClick={() =>
            toast("Moved to the new position", {
              description: "New toasts follow the viewport you pick.",
            })
          }
        >
          Show toast
        </Button>
      </PlaygroundStage>
      <PlaygroundRow className="[&>span]:w-24" label="Position">
        <PlaygroundOptions
          label="Position"
          options={POSITIONS}
          value={position}
          onValueChange={setPosition}
        />
      </PlaygroundRow>
    </PlaygroundFigure>
  )
}

function wait(milliseconds: number, fail: boolean) {
  return new Promise<string>((resolve, reject) =>
    window.setTimeout(
      () => (fail ? reject(new Error("Network error")) : resolve("report.pdf")),
      milliseconds,
    ),
  )
}

export function ToastPromiseDemo() {
  function run(fail: boolean) {
    toast
      .promise(wait(1800, fail), {
        loading: "Exporting report…",
        success: (file) => `${file} is ready`,
        error: "Export failed. Try again.",
      })
      .catch(() => undefined)
  }

  return (
    <PlaygroundFigure
      code={`toast.promise(exportReport(), {
  loading: "Exporting report…",
  success: (file) => \`\${file} is ready\`,
  error: "Export failed. Try again.",
})`}
    >
      <PlaygroundStage>
        <Button onClick={() => run(false)}>Export succeeds</Button>
        <Button onClick={() => run(true)}>Export fails</Button>
      </PlaygroundStage>
    </PlaygroundFigure>
  )
}
