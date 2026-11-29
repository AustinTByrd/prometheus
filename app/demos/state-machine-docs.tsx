"use client"

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import {
  AtSymbolIcon,
  Bars3Icon,
  BriefcaseIcon,
  CalendarDaysIcon,
  CheckIcon,
  ClockIcon,
  CurrencyDollarIcon,
  FolderIcon,
  HomeIcon,
  InboxIcon as InboxSolidIcon,
  Cog6ToothIcon,
  SparklesIcon,
  StarIcon,
} from "@heroicons/react/16/solid"
import { ExclamationCircleIcon, InboxIcon } from "@heroicons/react/24/outline"
import { z } from "zod"

import {
  StateMachineView,
  useMachine,
} from "@/components/site/state-machine"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"
import {
  Empty,
  EmptyState,
  EmptyStateAction,
  EmptyStateActions,
  EmptyStateBridge,
  EmptyStateContent,
  EmptyStateDescription,
  EmptyStateHeader,
  EmptyStateStage,
  EmptyStateTitle,
  type EmptyStateStatus,
} from "@/components/ui/empty"
import { ErrorState } from "@/components/ui/error"
import { Field, FieldLabel } from "@/components/ui/field"
import {
  Form,
  FormInput,
  FormRootError,
  FormSubmit,
  usePrometheusForm,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import {
  Lightbox,
  LightboxGallery,
  LightboxTrigger,
  type LightboxGalleryItem,
} from "@/components/ui/lightbox"
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroup,
  MenuItem,
  MenuLabel,
  MenuSeparator,
  MenuShortcut,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from "@/components/ui/menu"
import { RadioGroup, RadioItem } from "@/components/ui/radio-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import { Slider } from "@/components/ui/slider"
import { Spinner } from "@/components/ui/spinner"
import { Switch } from "@/components/ui/switch"
import {
  createTableColumnHelper,
  DataTable,
  type ColumnSplit,
} from "@/components/ui/table"
import { Tabs, TabsItem, TabsPanel } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { ToggleButton } from "@/components/ui/toggle-button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import {
  getMachine,
  type Machine,
  type MachineTransition,
} from "@/lib/state-machines"
import { cn } from "@/lib/utils"

function closeEvent(reason: string) {
  if (reason === "escape-key") return "ESCAPE"
  if (reason === "outside-press") return "OUTSIDE_PRESS"
  return "CLOSE"
}

const fruits = [
  { value: "apple", label: "Apple" },
  { value: "fig", label: "Fig" },
  { value: "pear", label: "Pear" },
]

function OverlayDemo({
  machine,
  kind,
}: {
  machine: Machine
  kind: "dialog" | "sheet" | "select"
}) {
  const { state, last, history, pinned, send, take, select, reset, resume } = useMachine(
    machine,
    { timers: false }
  )
  const open = (state === "opening" || state === "open") && !pinned
  const onOpenChange = (next: boolean, details: { reason: string }) => {
    if (next) send("OPEN")
    else if (!send(closeEvent(details.reason))) send("CLOSE")
  }
  const onOpenChangeComplete = () => send("ANIMATION_END")

  const stageNote = pinned ? (
    <span className="text-xs text-muted-foreground">
      Inspecting <code className="font-mono text-foreground">{state}</code> — press the trigger or{" "}
      <code className="font-mono text-foreground">OPEN</code> to mount the live portal.
    </span>
  ) : null

  let preview: ReactNode
  if (kind === "select") {
    preview = (
      <div className="flex flex-col items-center gap-2">
        <Select
          defaultValue="fig"
          items={fruits}
          onOpenChange={onOpenChange}
          onOpenChangeComplete={onOpenChangeComplete}
          open={open}
        >
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {fruits.map((fruit) => (
              <SelectItem key={fruit.value} value={fruit.value}>
                {fruit.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {stageNote}
      </div>
    )
  } else if (kind === "sheet") {
    preview = (
      <div className="flex flex-col items-center gap-2">
        <Button onClick={() => send("OPEN")}>Open sheet</Button>
        {stageNote}
        <Sheet
          onOpenChange={onOpenChange}
          onOpenChangeComplete={onOpenChangeComplete}
          open={open}
        >
          <SheetContent>
            <SheetHeader>
              <SheetTitle>Filters</SheetTitle>
              <SheetDescription>
                Press Escape, the backdrop, or the close button. Each one is its own event.
              </SheetDescription>
            </SheetHeader>
          </SheetContent>
        </Sheet>
      </div>
    )
  } else {
    preview = (
      <div className="flex flex-col items-center gap-2">
        <Button onClick={() => send("OPEN")}>Open dialog</Button>
        {stageNote}
        <Dialog
          onOpenChange={onOpenChange}
          onOpenChangeComplete={onOpenChangeComplete}
          open={open}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Archive project</DialogTitle>
              <DialogDescription>
                Press Escape, the backdrop, or a button. Each one is its own event.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose render={<Button />}>Cancel</DialogClose>
              <DialogClose render={<Button variant="primary" />}>Archive</DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    )
  }

  return (
    <StateMachineView
      history={history}
      last={last}
      machine={machine}
      onReset={reset}
      onResume={resume}
      onSelectState={select}
      onTake={take}
      pinned={pinned}
      state={state}
    >
      {preview}
    </StateMachineView>
  )
}

function MenuMachineDemo({ machine }: { machine: Machine }) {
  const { state, last, history, pinned, send, take, select, reset, resume } = useMachine(
    machine,
    { timers: true }
  )
  const [bookmarks, setBookmarks] = useState(true)
  const open = state === "opening" || state === "open" || state === "submenu-open"
  const subOpen = state === "submenu-open"

  return (
    <StateMachineView
      history={history}
      last={last}
      machine={machine}
      onReset={reset}
      onResume={resume}
      onSelectState={select}
      onTake={take}
      pinned={pinned}
      state={state}
    >
      <Menu
        onOpenChange={(next) => {
          if (next) send("OPEN")
          else send("DISMISS") || send("SELECT")
        }}
        open={open}
      >
        <MenuTrigger render={<Button variant="outlined">Actions menu</Button>} />
        <MenuContent align="start" className="w-52">
          <MenuGroup>
            <MenuLabel>Workspace</MenuLabel>
            <MenuItem onClick={() => send("SELECT")}>
              Rename
              <MenuShortcut>⌘R</MenuShortcut>
            </MenuItem>
            <MenuCheckboxItem
              checked={bookmarks}
              onCheckedChange={setBookmarks}
            >
              Show bookmarks
            </MenuCheckboxItem>
          </MenuGroup>
          <MenuSeparator />
          <MenuSub
            onOpenChange={(next) => {
              if (next) send("OPEN_SUB")
              else send("CLOSE_SUB")
            }}
            open={subOpen}
          >
            <MenuSubTrigger>Invite member</MenuSubTrigger>
            <MenuSubContent>
              <MenuItem onClick={() => send("SELECT")}>Email invite</MenuItem>
              <MenuItem onClick={() => send("SELECT")}>Copy link</MenuItem>
            </MenuSubContent>
          </MenuSub>
        </MenuContent>
      </Menu>
    </StateMachineView>
  )
}

function TooltipDemo({ machine }: { machine: Machine }) {
  const { state, last, history, pinned, send, take, select, reset, resume } = useMachine(
    machine,
    { timers: true }
  )
  const stateRef = useRef(state)
  stateRef.current = state
  const open = state === "entering" || state === "open" || state === "exiting"

  const onOpenChange = (next: boolean, details: { reason: string }) => {
    if (next) {
      if (details.reason === "trigger-focus") send("FOCUS")
      else
        send("DELAY_END") ||
          send("HOVER", "within provider timeout") ||
          send("HOVER", "delay is zero")
      return
    }
    if (details.reason === "escape-key") send("ESCAPE")
    else if (details.reason === "focus-out") send("BLUR")
    else if (details.reason === "trigger-hover") send("UNHOVER")
    else send("DISMISS") || send("UNHOVER")
  }

  const onOpenChangeComplete = (next: boolean) => {
    const current = stateRef.current
    if (next && current === "entering") send("ANIMATION_END")
    if (!next && current === "exiting") send("ANIMATION_END")
  }

  const triggerLabel =
    state === "delayed"
      ? "Hover delay…"
      : state === "entering"
        ? "Entering"
        : state === "exiting"
          ? "Exiting"
          : state === "open"
            ? "Open"
            : "Hover or focus"

  return (
    <StateMachineView
      history={history}
      last={last}
      machine={machine}
      onReset={reset}
      onResume={resume}
      onSelectState={select}
      onTake={take}
      pinned={pinned}
      state={state}
    >
      <Tooltip
        onOpenChange={onOpenChange}
        onOpenChangeComplete={onOpenChangeComplete}
        open={open}
      >
        <TooltipTrigger
          delay={600}
          onPointerEnter={() => {
            if (stateRef.current === "closed") send("HOVER", "delay remains")
            else if (stateRef.current === "exiting") send("HOVER")
          }}
          onPointerLeave={() => {
            if (stateRef.current === "delayed") send("UNHOVER")
          }}
          render={<Button className="w-36" variant="outlined" />}
        >
          {triggerLabel}
        </TooltipTrigger>
        <TooltipContent>Icon labels, shortcuts, and overflow text.</TooltipContent>
      </Tooltip>
    </StateMachineView>
  )
}

function DrawerDemo({ machine }: { machine: Machine }) {
  const { state, last, history, pinned, send, take, select, reset, resume } = useMachine(
    machine,
    { timers: false }
  )
  const open = (state === "opening" || state === "open" || state === "swiping") && !pinned
  const stateRef = useRef(state)
  stateRef.current = state
  const [popup, setPopup] = useState<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!popup) return
    let swiping = popup.hasAttribute("data-swiping")
    const observer = new MutationObserver(() => {
      const now = popup.hasAttribute("data-swiping")
      if (now === swiping) return
      swiping = now
      if (now) {
        send("SWIPE_START")
        return
      }
      window.setTimeout(() => {
        if (stateRef.current === "swiping")
          send("RELEASE", "short of the dismiss threshold")
      }, 0)
    })
    observer.observe(popup, { attributeFilter: ["data-swiping"], attributes: true })
    return () => observer.disconnect()
  }, [popup, send])

  return (
    <StateMachineView
      history={history}
      last={last}
      machine={machine}
      onReset={reset}
      onResume={resume}
      onSelectState={select}
      onTake={take}
      pinned={pinned}
      state={state}
    >
      <div className="flex flex-col items-center gap-2">
        <Button onClick={() => send("OPEN")}>Open drawer</Button>
        {pinned ? (
          <span className="text-xs text-muted-foreground">
            Inspecting <code className="font-mono text-foreground">{state}</code> — press Open drawer to try the live swipe gesture.
          </span>
        ) : null}
      </div>
      <Drawer
        onOpenChange={(next, details) => {
          if (next) send("OPEN")
          else if (details.reason !== "swipe") send("CLOSE")
          else if (!send("RELEASE", "past the dismiss threshold")) send("CLOSE")
        }}
        onOpenChangeComplete={() => send("ANIMATION_END")}
        open={open}
        showSwipeHandle
      >
        <DrawerContent ref={setPopup}>
          <DrawerHeader>
            <DrawerTitle>Move to folder</DrawerTitle>
            <DrawerDescription>
              Drag the drawer down a little and let go, then drag it further.
            </DrawerDescription>
          </DrawerHeader>
          <DrawerFooter>
            <DrawerClose render={<Button />}>Done</DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </StateMachineView>
  )
}

const LIGHTBOX_SAMPLE: LightboxGalleryItem[] = [
  {
    id: "lake",
    src: "/lightbox/lake.jpg",
    thumb: "/lightbox/lake-thumb.jpg",
    alt: "A rowboat on a turquoise alpine lake below limestone cliffs",
    caption: "Rowing out at noon",
    width: 1600,
    height: 1067,
  },
]

function LightboxMachineDemo({ machine }: { machine: Machine }) {
  const { state, last, history, pinned, send, take, select, reset, resume } = useMachine(
    machine,
    { timers: true }
  )
  const photo = LIGHTBOX_SAMPLE[0]

  return (
    <StateMachineView
      history={history}
      last={last}
      machine={machine}
      onReset={reset}
      onResume={resume}
      onSelectState={select}
      onTake={take}
      pinned={pinned}
      state={state}
    >
      <div className="flex flex-col items-center gap-2.5">
        <Lightbox
          onOpenChange={(open) => {
            if (open) send("OPEN")
            else send("CLOSE")
          }}
        >
          <LightboxTrigger className="aspect-[3/2] w-48" index={0}>
            {({ imageRef }) => (
              <img
                alt={photo.alt}
                height={photo.height}
                ref={imageRef}
                src={photo.thumb}
                width={photo.width}
              />
            )}
          </LightboxTrigger>
          <LightboxGallery aria-label={photo.alt} items={LIGHTBOX_SAMPLE} />
        </Lightbox>
        <span className="text-xs text-muted-foreground">
          Click the photo to open live, or step through{" "}
          <code className="font-mono text-foreground">{state}</code> states below.
        </span>
      </div>
    </StateMachineView>
  )
}

function SidebarMachineDemo({ machine }: { machine: Machine }) {
  const { state, last, history, pinned, send, take, select, reset, resume } = useMachine(
    machine,
    { timers: false }
  )
  const [desktopPref, setDesktopPref] = useState<"expanded" | "collapsed">("expanded")

  const isMobile = state === "sheet-closed" || state === "sheet-open"
  const expanded = state === "expanded"
  const sheetOpen = state === "sheet-open"

  const navItems = [
    { label: "Home", icon: HomeIcon },
    { label: "Inbox", icon: InboxSolidIcon },
    { label: "Settings", icon: Cog6ToothIcon },
  ]

  const handleTake = (transition: MachineTransition) => {
    if (transition.to === "expanded" || transition.to === "collapsed") {
      setDesktopPref(transition.to)
    }
    take(transition)
  }

  const handleSelect = (stateId: string) => {
    if (stateId === "expanded" || stateId === "collapsed") {
      setDesktopPref(stateId)
    }
    select(stateId)
  }

  return (
    <StateMachineView
      history={history}
      last={last}
      machine={machine}
      onReset={() => {
        setDesktopPref("expanded")
        reset()
      }}
      onResume={resume}
      onSelectState={handleSelect}
      onTake={handleTake}
      pinned={pinned}
      state={state}
    >
      <div className="flex w-full max-w-md flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5">
            <Button
              onClick={() => send("TOGGLE")}
              size="xs"
              variant="outlined"
            >
              <Bars3Icon className="size-3" data-icon="inline-start" />
              Toggle (⌘B)
            </Button>
          </div>
          <div className="flex rounded-md bg-muted p-0.5" role="group" aria-label="Viewport">
            <button
              aria-pressed={!isMobile}
              className={cn(
                "cursor-pointer rounded-xs px-2 py-0.5 text-[11px] font-medium transition-colors duration-(--duration-fast)",
                !isMobile ? "bg-card text-foreground shadow-surface-2" : "text-muted-foreground"
              )}
              onClick={() => {
                if (isMobile) {
                  if (state === "sheet-open") send("TOGGLE")
                  send("WIDEN", `desktop state was ${desktopPref}`)
                }
              }}
              type="button"
            >
              Desktop (≥ md)
            </button>
            <button
              aria-pressed={isMobile}
              className={cn(
                "cursor-pointer rounded-xs px-2 py-0.5 text-[11px] font-medium transition-colors duration-(--duration-fast)",
                isMobile ? "bg-card text-foreground shadow-surface-2" : "text-muted-foreground"
              )}
              onClick={() => {
                if (!isMobile) send("NARROW")
              }}
              type="button"
            >
              Mobile (&lt; md)
            </button>
          </div>
        </div>

        {/* Miniature app shell surface showing live sidebar geometry */}
        <div
          className={cn(
            "relative flex h-36 overflow-hidden rounded-lg border border-border bg-card transition-[width] duration-(--duration-standard) ease-(--ease-standard)",
            isMobile ? "mx-auto w-64" : "w-full"
          )}
        >
          {!isMobile ? (
            <aside
              className={cn(
                "flex shrink-0 flex-col gap-1 border-r border-border bg-muted/40 p-2 transition-[width] duration-(--duration-standard) ease-(--ease-standard)",
                expanded ? "w-36" : "w-11 items-center"
              )}
              data-state={expanded ? "expanded" : "collapsed"}
            >
              {navItems.map(({ label, icon: Icon }) =>
                expanded ? (
                  <div
                    className="flex items-center gap-2 rounded-sm px-2 py-1 text-xs text-foreground hover:bg-hover"
                    key={label}
                  >
                    <Icon className="size-3.5 shrink-0 text-muted-foreground" />
                    <span className="truncate">{label}</span>
                  </div>
                ) : (
                  <Tooltip key={label}>
                    <TooltipTrigger
                      render={
                        <button
                          aria-label={label}
                          className="flex size-7 items-center justify-center rounded-sm text-muted-foreground hover:bg-hover hover:text-foreground"
                          type="button"
                        />
                      }
                    >
                      <Icon className="size-3.5" />
                    </TooltipTrigger>
                    <TooltipContent side="right">{label}</TooltipContent>
                  </Tooltip>
                )
              )}
            </aside>
          ) : null}

          <div className="flex flex-1 flex-col justify-between p-3 text-xs">
            <div className="flex items-center gap-2 text-muted-foreground">
              <span className="font-medium text-foreground">Workspace</span>
              <span>·</span>
              <span className="font-mono text-[11px]">{state}</span>
            </div>
            <p className="text-[11px] text-muted-foreground">
              {isMobile
                ? `Desktop preference preserved (${desktopPref}).`
                : expanded
                  ? "Labels inline; icon tooltips hidden."
                  : "Hover collapsed icons to see right-side tooltips."}
            </p>
          </div>

          {isMobile && sheetOpen ? (
            <div className="absolute inset-0 flex bg-foreground/15">
              <div className="flex h-full w-40 flex-col gap-1 border-r border-border bg-card p-2 shadow-surface-2">
                <span className="px-2 py-1 text-[11px] font-medium text-muted-foreground">
                  Mobile Sheet
                </span>
                {navItems.map(({ label, icon: Icon }) => (
                  <div
                    className="flex items-center gap-2 rounded-sm px-2 py-1 text-xs text-foreground"
                    key={label}
                  >
                    <Icon className="size-3.5 shrink-0 text-muted-foreground" />
                    <span>{label}</span>
                  </div>
                ))}
              </div>
              <button
                aria-label="Close mobile sheet"
                className="flex-1 cursor-pointer"
                onClick={() => send("TOGGLE")}
                type="button"
              />
            </div>
          ) : null}
        </div>
      </div>
    </StateMachineView>
  )
}

function ButtonMachineDemo({ machine }: { machine: Machine }) {
  const { state, last, history, pinned, send, take, select, reset, resume } = useMachine(
    machine,
    { timers: true }
  )
  const [saved, setSaved] = useState(false)
  const pendingTimer = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (pendingTimer.current) window.clearTimeout(pendingTimer.current)
    }
  }, [])

  const triggerAsyncSave = () => {
    if (state === "disabled" || state === "pending") return
    send("PRESS")
    send("CONTENT_CHANGE")
    if (pendingTimer.current) window.clearTimeout(pendingTimer.current)
    pendingTimer.current = window.setTimeout(() => {
      setSaved(true)
      send("RESOLVE")
    }, 1100)
  }

  const label =
    state === "pending" ? (
      <>
        <Spinner data-icon="inline-start" />
        Saving…
      </>
    ) : state === "swapping" ? (
      <>
        <CheckIcon data-icon="inline-start" />
        {saved ? "Saved" : "Updating…"}
      </>
    ) : saved && state === "idle" ? (
      <>
        <CheckIcon data-icon="inline-start" />
        Saved
      </>
    ) : (
      "Save changes"
    )

  return (
    <StateMachineView
      history={history}
      last={last}
      machine={machine}
      onReset={() => {
        setSaved(false)
        reset()
      }}
      onResume={resume}
      onSelectState={(id) => {
        if (id === "idle") setSaved(false)
        select(id)
      }}
      onTake={(transition) => {
        if (transition.event === "RESOLVE") setSaved(true)
        if (transition.to === "idle") setSaved(false)
        take(transition)
      }}
      pinned={pinned}
      state={state}
    >
      <div className="flex flex-col items-center gap-2.5">
        <Button
          aria-busy={state === "pending" || undefined}
          className={state === "active" ? "scale-[0.97]" : undefined}
          disabled={state === "disabled" || state === "pending"}
          onClick={triggerAsyncSave}
          onPointerDown={() => {
            if (state === "idle") send("PRESS")
          }}
          variant="primary"
        >
          {label}
        </Button>
        <span className="text-xs text-muted-foreground">
          Click to run the 220ms content swap → pending Spinner cycle.
        </span>
      </div>
    </StateMachineView>
  )
}

function ToggleButtonMachineDemo({ machine }: { machine: Machine }) {
  const { state, last, history, pinned, send, take, select, reset, resume } = useMachine(
    machine,
    { timers: false }
  )
  const pressed = state === "selected"
  const disabled = state === "disabled"
  const wasPressedRef = useRef(false)

  return (
    <StateMachineView
      history={history}
      last={last}
      machine={machine}
      onReset={reset}
      onResume={resume}
      onSelectState={select}
      onTake={take}
      pinned={pinned}
      state={state}
    >
      <ToggleButton
        className={state === "pressing" ? "scale-[0.95]" : undefined}
        disabled={disabled}
        onPointerDown={() => {
          wasPressedRef.current = pressed
          send("PRESS")
        }}
        onPressedChange={(next) => {
          if (state === "pressing") {
            send(next ? "COMMIT_ON" : "COMMIT_OFF")
          } else {
            select(next ? "selected" : "off")
          }
        }}
        pressed={pressed}
      >
        <StarIcon data-icon="inline-start" />
        {pressed ? "Starred" : "Star"}
      </ToggleButton>
    </StateMachineView>
  )
}

function SwitchMachineDemo({ machine }: { machine: Machine }) {
  const { state, last, history, pinned, send, take, select, reset, resume } = useMachine(
    machine,
    { timers: false }
  )
  const checked = state === "on"
  const disabled = state === "disabled"
  const startX = useRef<number | null>(null)
  const draggingRef = useRef(false)

  return (
    <StateMachineView
      history={history}
      last={last}
      machine={machine}
      onReset={reset}
      onResume={resume}
      onSelectState={select}
      onTake={take}
      pinned={pinned}
      state={state}
    >
      <div
        onPointerDown={(event) => {
          if (disabled) return
          startX.current = event.clientX
          draggingRef.current = false
          send("PRESS")
        }}
        onPointerEnter={() => {
          if (state === "off") send("HOVER")
        }}
        onPointerLeave={() => {
          if (state === "hovered") send("UNHOVER")
        }}
        onPointerMove={(event) => {
          if (startX.current === null || draggingRef.current) return
          if (Math.abs(event.clientX - startX.current) > 2) {
            draggingRef.current = true
            send("DRAG")
          }
        }}
        onPointerUp={() => {
          startX.current = null
          draggingRef.current = false
        }}
      >
        <Switch
          checked={checked}
          disabled={disabled}
          label="Instant notifications"
          onToggle={() => {
            if (state === "dragging") {
              send(
                "RELEASE",
                checked ? "before midpoint (<= 50%)" : "past midpoint (> 50%)"
              )
            } else if (state === "pressed") {
              send("RELEASE") || select(checked ? "off" : "on")
            } else {
              send("KEY_TOGGLE") || select(checked ? "off" : "on")
            }
          }}
        />
      </div>
    </StateMachineView>
  )
}

function CheckboxMachineDemo({ machine }: { machine: Machine }) {
  const { state, last, history, pinned, send, take, select, reset, resume } = useMachine(
    machine,
    { timers: false }
  )

  return (
    <StateMachineView
      history={history}
      last={last}
      machine={machine}
      onReset={reset}
      onResume={resume}
      onSelectState={select}
      onTake={take}
      pinned={pinned}
      state={state}
    >
      <div className="flex flex-col gap-1.5">
        <Field orientation="horizontal">
          <Checkbox
            aria-invalid={state === "invalid" || undefined}
            checked={state === "checked"}
            disabled={state === "disabled"}
            id="machine-checkbox"
            indeterminate={state === "indeterminate"}
            onCheckedChange={(next) => {
              if (!send("TOGGLE")) select(next ? "checked" : "unchecked")
            }}
          />
          <FieldLabel htmlFor="machine-checkbox">
            {state === "indeterminate"
              ? "2 of 4 permissions selected"
              : "Accept workspace terms"}
          </FieldLabel>
        </Field>
        {state === "invalid" ? (
          <p className="text-xs text-destructive" role="alert">
            You must accept the terms before continuing.
          </p>
        ) : null}
      </div>
    </StateMachineView>
  )
}

const RADIO_OPTIONS = ["Linear", "Exponential", "Spring"]

function RadioGroupMachineDemo({ machine }: { machine: Machine }) {
  const { state, last, history, pinned, send, take, select, reset, resume } = useMachine(
    machine,
    { timers: false }
  )
  const [selectedIndex, setSelectedIndex] = useState(0)

  return (
    <StateMachineView
      history={history}
      last={last}
      machine={machine}
      onReset={() => {
        setSelectedIndex(0)
        reset()
      }}
      onResume={resume}
      onSelectState={select}
      onTake={(transition) => {
        if (transition.event === "ARROW" || transition.event === "SELECT") {
          setSelectedIndex((prev) => (prev + 1) % RADIO_OPTIONS.length)
        }
        take(transition)
      }}
      pinned={pinned}
      state={state}
    >
      <div
        className="w-full max-w-xs"
        onBlur={() => send("BLUR")}
        onFocus={() => send("FOCUS")}
        onKeyDown={(event) => {
          if (
            event.key === "ArrowDown" ||
            event.key === "ArrowUp" ||
            event.key === "ArrowLeft" ||
            event.key === "ArrowRight" ||
            event.key === "Home" ||
            event.key === "End"
          ) {
            send("ARROW")
          }
        }}
        onPointerEnter={() => send("HOVER")}
        onPointerLeave={() => send("UNHOVER")}
      >
        <RadioGroup selectedIndex={selectedIndex}>
          {RADIO_OPTIONS.map((label, index) => (
            <RadioItem
              index={index}
              key={label}
              label={label}
              onSelect={() => {
                setSelectedIndex(index)
                send("SELECT")
              }}
              selected={selectedIndex === index}
            />
          ))}
        </RadioGroup>
      </div>
    </StateMachineView>
  )
}

const TAB_ITEMS = [
  { label: "Teamspaces", icon: FolderIcon, summary: "Shared spaces with permissions and templates." },
  { label: "Recents", icon: ClockIcon, summary: "Documents opened over the last fourteen days." },
  { label: "Favorites", icon: StarIcon, summary: "Pinned views that stay one click away." },
] as const

function TabsMachineDemo({ machine }: { machine: Machine }) {
  const { state, last, history, pinned, send, take, select, reset, resume } = useMachine(
    machine,
    { timers: true }
  )
  const [selectedIndex, setSelectedIndex] = useState(0)
  const lastDisabled = state === "disabled"

  return (
    <StateMachineView
      history={history}
      last={last}
      machine={machine}
      onReset={() => {
        setSelectedIndex(0)
        reset()
      }}
      onResume={resume}
      onSelectState={select}
      onTake={(transition) => {
        if (transition.event === "CLICK" || transition.event === "ACTIVATE") {
          setSelectedIndex((prev) => (prev + 1) % (lastDisabled ? 2 : TAB_ITEMS.length))
        }
        take(transition)
      }}
      pinned={pinned}
      state={state}
    >
      <div
        className="flex flex-col items-start gap-3"
        onBlur={() => send("BLUR")}
        onKeyDown={(event) => {
          if (
            event.key === "ArrowLeft" ||
            event.key === "ArrowRight" ||
            event.key === "Home" ||
            event.key === "End"
          ) {
            send("ARROW")
          } else if (event.key === "Enter" || event.key === " ") {
            send("ACTIVATE")
          }
        }}
      >
        <Tabs
          idPrefix="machine-tabs"
          onSelect={(index) => {
            setSelectedIndex(index)
            send("CLICK") || send("ACTIVATE")
          }}
          selectedIndex={selectedIndex}
        >
          {TAB_ITEMS.map((tab, index) => (
            <TabsItem
              disabled={lastDisabled && index === 2}
              icon={tab.icon}
              index={index}
              key={tab.label}
              label={tab.label}
            />
          ))}
        </Tabs>
        {TAB_ITEMS.map((tab, index) => (
          <TabsPanel
            className="text-xs text-muted-foreground"
            idPrefix="machine-tabs"
            index={index}
            key={tab.label}
            selectedIndex={selectedIndex}
          >
            {tab.summary}
          </TabsPanel>
        ))}
      </div>
    </StateMachineView>
  )
}

function SliderMachineDemo({ machine }: { machine: Machine }) {
  const { state, last, history, pinned, send, take, select, reset, resume } = useMachine(
    machine,
    { timers: false }
  )
  const [value, setValue] = useState(60)
  const disabled = state === "disabled"

  return (
    <StateMachineView
      history={history}
      last={last}
      machine={machine}
      onReset={() => {
        setValue(60)
        reset()
      }}
      onResume={resume}
      onSelectState={select}
      onTake={(transition) => {
        if (transition.event === "STEP") {
          setValue((prev) => (prev >= 90 ? 20 : prev + 10))
        }
        take(transition)
      }}
      pinned={pinned}
      state={state}
    >
      <div
        className="w-full max-w-xs"
        onBlur={() => send("BLUR")}
        onFocus={() => send("FOCUS")}
        onKeyDown={(event) => {
          if (
            event.key === "ArrowLeft" ||
            event.key === "ArrowRight" ||
            event.key === "Home" ||
            event.key === "End"
          ) {
            send("STEP")
          } else if (event.key === "Escape") {
            send("CANCEL")
          } else if (event.key === "Enter") {
            send("COMMIT")
          }
        }}
        onPointerDown={() => {
          if (!disabled) send("DRAG_START")
        }}
        onPointerEnter={() => {
          if (!disabled) send("HOVER")
        }}
        onPointerLeave={() => {
          if (state === "hovering") send("UNHOVER")
        }}
        onPointerUp={() => {
          if (state === "dragging") send("DRAG_END")
        }}
      >
        <Slider
          disabled={disabled}
          formatValue={(v) => `${v}%`}
          label="Opacity"
          onChange={(next) => setValue(next as number)}
          showSteps
          size="compact"
          step={10}
          value={value}
        />
      </div>
    </StateMachineView>
  )
}

const TAKEN_USERNAMES = ["admin", "prometheus", "root"]

function InputDemo({ machine }: { machine: Machine }) {
  const [value, setValue] = useState("")
  const [focused, setFocused] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [disabled, setDisabled] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const check = useRef(0)

  const derived = disabled
    ? "disabled"
    : pending
      ? "pending"
      : error
        ? "invalid"
        : focused
          ? "focused"
          : value
            ? "filled"
            : "empty"
  const { state, last, history } = useMachine(machine, { state: derived, syncUrl: false })

  const applyState = (target: string) => {
    check.current++
    if (target === "empty") {
      setDisabled(false)
      setPending(false)
      setError(null)
      setFocused(false)
      setValue("")
      inputRef.current?.blur()
    } else if (target === "focused") {
      setDisabled(false)
      setPending(false)
      setError(null)
      if (!value) setValue("ada")
      setFocused(true)
      window.requestAnimationFrame(() => inputRef.current?.focus())
    } else if (target === "filled") {
      setDisabled(false)
      setPending(false)
      setError(null)
      setFocused(false)
      setValue((prev) => (prev.trim().length >= 3 && !TAKEN_USERNAMES.includes(prev.toLowerCase()) ? prev : "ada.lovelace"))
      inputRef.current?.blur()
    } else if (target === "pending") {
      setDisabled(false)
      setError(null)
      setFocused(false)
      setValue((prev) => prev || "ada.lovelace")
      setPending(true)
      inputRef.current?.blur()
    } else if (target === "invalid") {
      setDisabled(false)
      setPending(false)
      setFocused(false)
      setValue("admin")
      setError("admin is taken. Try another.")
      inputRef.current?.blur()
    } else if (target === "disabled") {
      setPending(false)
      setError(null)
      setFocused(false)
      setDisabled(true)
      inputRef.current?.blur()
    }
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const targetMachine = params.get("machine")
    const targetState = params.get("state")
    if (!targetState) return
    if (targetMachine && targetMachine !== machine.id) return
    if (machine.states.some((item) => item.id === targetState)) {
      applyState(targetState)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [machine.id])

  function onBlur() {
    setFocused(false)
    const next = value.trim()
    if (!next || error) return
    if (next.length < 3) {
      setError("Use at least 3 characters.")
      return
    }
    const id = ++check.current
    setPending(true)
    window.setTimeout(() => {
      if (id !== check.current) return
      setPending(false)
      if (TAKEN_USERNAMES.includes(next.toLowerCase()))
        setError(`${next} is taken. Try another.`)
    }, 900)
  }

  return (
    <StateMachineView
      history={history}
      last={last}
      machine={machine}
      onReset={() => applyState(machine.initial)}
      onSelectState={applyState}
      onTake={(transition) => applyState(transition.to)}
      state={state}
    >
      <div className="flex w-full max-w-xs flex-col gap-2">
        <label className="text-sm font-medium" htmlFor="machine-username">
          Username
        </label>
        <Input
          aria-describedby="machine-username-note"
          autoCapitalize="none"
          autoComplete="username"
          disabled={disabled}
          id="machine-username"
          invalid={Boolean(error)}
          onBlur={onBlur}
          onChange={(event) => {
            setValue(event.target.value)
            setError(null)
            setPending(false)
            check.current++
          }}
          onFocus={() => setFocused(true)}
          pending={pending}
          placeholder="ada"
          ref={inputRef}
          spellCheck={false}
          start={<AtSymbolIcon />}
          value={value}
        />
        <p
          className={error ? "text-sm text-destructive" : "text-sm text-muted-foreground"}
          id="machine-username-note"
          role={error ? "alert" : undefined}
        >
          {error ?? "Blur to check it. Try admin, or pick any state below."}
        </p>
      </div>
    </StateMachineView>
  )
}

const signupSchema = z.object({ email: z.string().email("Enter a valid email.") })

function FormDemo({ machine }: { machine: Machine }) {
  const form = usePrometheusForm(signupSchema, { defaultValues: { email: "" } })
  const [outcome, setOutcome] = useState<"success" | "failure">("success")
  const [pending, setPending] = useState(false)
  const [succeeded, setSucceeded] = useState(false)
  const { errors } = form.formState

  useEffect(() => {
    const subscription = form.watch(() => setSucceeded(false))
    return () => subscription.unsubscribe()
  }, [form])

  const derived = pending
    ? "submitting"
    : errors.root
      ? "failed"
      : Object.keys(errors).some((key) => key !== "root")
        ? "invalid"
        : succeeded
          ? "succeeded"
          : "idle"
  const { state, last, history } = useMachine(machine, { state: derived, syncUrl: false })

  const applyState = (target: string) => {
    if (target === "idle") {
      setPending(false)
      setSucceeded(false)
      form.clearErrors()
      form.setValue("email", "")
    } else if (target === "invalid") {
      setPending(false)
      setSucceeded(false)
      form.clearErrors("root")
      form.setValue("email", "not-an-email")
      form.setError("email", { message: "Enter a valid email." })
    } else if (target === "submitting") {
      setSucceeded(false)
      form.clearErrors()
      form.setValue("email", "ada@prometheus.dev")
      setPending(true)
    } else if (target === "succeeded") {
      setPending(false)
      form.clearErrors()
      form.setValue("email", "ada@prometheus.dev")
      setSucceeded(true)
    } else if (target === "failed") {
      setPending(false)
      setSucceeded(false)
      form.clearErrors("email")
      form.setValue("email", "ada@prometheus.dev")
      form.setError("root", {
        message: "The server is busy. Try again in a moment.",
      })
    }
  }

  return (
    <StateMachineView
      history={history}
      last={last}
      machine={machine}
      onReset={() => applyState(machine.initial)}
      onSelectState={applyState}
      onTake={(transition) => applyState(transition.to)}
      state={state}
    >
      <div className="flex w-full max-w-sm flex-col gap-4">
        <Form
          form={form}
          onSubmit={async () => {
            setPending(true)
            setSucceeded(false)
            await new Promise((resolve) => window.setTimeout(resolve, 1200))
            setPending(false)
            if (outcome === "failure") {
              form.setError("root", {
                message: "The server is busy. Try again in a moment.",
              })
            } else {
              setSucceeded(true)
            }
          }}
        >
          <FormInput
            label="Email"
            name="email"
            placeholder="you@example.com"
            readOnly={pending}
            type="email"
          />
          <FormRootError />
          <div className="flex items-center justify-between gap-3">
            <div
              aria-label="Server response"
              className="flex rounded-full bg-muted p-0.5"
              role="group"
            >
              {(
                [
                  ["success", "Server accepts"],
                  ["failure", "Server fails"],
                ] as const
              ).map(([id, name]) => (
                <button
                  aria-pressed={outcome === id}
                  className={`cursor-pointer rounded-full px-2.5 py-1 text-xs font-medium ${
                    outcome === id
                      ? "bg-card text-foreground shadow-surface-2"
                      : "text-muted-foreground"
                  }`}
                  key={id}
                  onClick={() => setOutcome(id)}
                  type="button"
                >
                  {name}
                </button>
              ))}
            </div>
            {pending ? (
              <Button disabled type="submit">
                <Spinner data-icon="inline-start" />
                Saving
              </Button>
            ) : (
              <FormSubmit>Sign up</FormSubmit>
            )}
          </div>
          {succeeded ? (
            <p className="text-xs text-muted-foreground">
              Saved <span className="font-medium text-foreground">{form.getValues("email")}</span>.
            </p>
          ) : null}
        </Form>
      </div>
    </StateMachineView>
  )
}

function RevealDemo({ machine }: { machine: Machine }) {
  const { state, last, history, pinned, take, select, reset, resume } = useMachine(machine)
  const loading = state === "held" || state === "skeleton"

  return (
    <StateMachineView
      history={history}
      last={last}
      machine={machine}
      onReset={reset}
      onResume={resume}
      onSelectState={select}
      onTake={take}
      pinned={pinned}
      state={state}
    >
      <div className="w-full max-w-sm">
        <Skeleton label="Loading profile" loading={loading}>
          <div className="flex items-start gap-3">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-foreground/10 text-xs font-medium">
              A
            </span>
            <div className="flex flex-col gap-1">
              <span className="text-sm font-medium">Ada Lovelace</span>
              <span className="text-sm text-muted-foreground">
                Analyst. Writes the notes that outlive the machine.
              </span>
            </div>
          </div>
        </Skeleton>
      </div>
    </StateMachineView>
  )
}

type Order = { id: string; item: string; price: string }

const orders: Order[] = [
  { id: "1042", item: "Linen apron", price: "$48" },
  { id: "1041", item: "Field notebook", price: "$16" },
]

function DataViewDemo({ machine }: { machine: Machine }) {
  const { state, last, history, pinned, send, take, select, reset, resume } = useMachine(machine)
  const data = state === "ready" ? orders : null

  return (
    <StateMachineView
      history={history}
      last={last}
      machine={machine}
      onReset={reset}
      onResume={resume}
      onSelectState={select}
      onTake={take}
      pinned={pinned}
      state={state}
    >
      <div className="w-full max-w-sm">
        <Skeleton
          data={data}
          empty={state === "empty"}
          emptyMessage={
            <Empty
              actions={
                <Button onClick={() => send("REFRESH")} size="sm">
                  New order
                </Button>
              }
              className="py-6"
              description="Orders you create will show up here."
              icon={<InboxIcon />}
              title="No orders yet"
            />
          }
          error={
            state === "error" ? (
              <ErrorState
                actions={
                  <Button onClick={() => send("RETRY")} size="sm">
                    Try again
                  </Button>
                }
                className="py-6"
                description="The orders could not be loaded. Your place in the list is unchanged."
                icon={<ExclamationCircleIcon />}
                title="Orders didn't load"
              />
            ) : undefined
          }
          label="Loading orders"
          sample={orders}
        >
          {(rows) => (
            <div className="flex flex-col gap-2 text-sm">
              {rows.map((order) => (
                <div className="flex justify-between" key={order.id}>
                  <span>
                    #{order.id} {order.item}
                  </span>
                  <span className="text-muted-foreground">{order.price}</span>
                </div>
              ))}
              <Button
                className="self-start"
                onClick={() => send("REFRESH")}
                size="sm"
                variant="ghost"
              >
                Refresh
              </Button>
            </div>
          )}
        </Skeleton>
      </div>
    </StateMachineView>
  )
}

const BIO_MAX = 80
const FULL_BIO =
  "Designing calm, predictable interfaces where every transition is easy to inspect"

function TextareaDemo({ machine }: { machine: Machine }) {
  const [value, setValue] = useState("")
  const [focused, setFocused] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [disabled, setDisabled] = useState(false)
  const areaRef = useRef<HTMLTextAreaElement>(null)

  const derived = disabled
    ? "disabled"
    : error
      ? "invalid"
      : focused && value.length >= BIO_MAX
        ? "limit"
        : focused
          ? "focused"
          : value
            ? "filled"
            : "empty"
  const { state, last, history } = useMachine(machine, { state: derived, syncUrl: false })

  const applyState = (target: string) => {
    if (target === "empty") {
      setDisabled(false)
      setError(null)
      setFocused(false)
      setValue("")
      areaRef.current?.blur()
    } else if (target === "focused") {
      setDisabled(false)
      setError(null)
      setValue((prev) =>
        prev.length >= BIO_MAX || !prev ? "Writes notes on interfaces and motion." : prev
      )
      setFocused(true)
      window.requestAnimationFrame(() => areaRef.current?.focus())
    } else if (target === "filled") {
      setDisabled(false)
      setError(null)
      setFocused(false)
      setValue((prev) =>
        prev.trim().length >= 12 ? prev : "Writes notes on interfaces, typography, and motion."
      )
      areaRef.current?.blur()
    } else if (target === "limit") {
      setDisabled(false)
      setError(null)
      setValue(FULL_BIO.slice(0, BIO_MAX))
      setFocused(true)
      window.requestAnimationFrame(() => areaRef.current?.focus())
    } else if (target === "invalid") {
      setDisabled(false)
      setFocused(false)
      setValue("Too short")
      setError("Write at least 12 characters.")
      areaRef.current?.blur()
    } else if (target === "disabled") {
      setError(null)
      setFocused(false)
      setDisabled(true)
      areaRef.current?.blur()
    }
  }

  return (
    <StateMachineView
      history={history}
      last={last}
      machine={machine}
      onReset={() => applyState(machine.initial)}
      onSelectState={applyState}
      onTake={(transition) => applyState(transition.to)}
      state={state}
    >
      <div className="flex w-full max-w-xs flex-col gap-2">
        <label className="text-sm font-medium" htmlFor="machine-bio">
          Bio
        </label>
        <Textarea
          aria-describedby="machine-bio-note"
          count="characters"
          disabled={disabled}
          id="machine-bio"
          invalid={Boolean(error)}
          maxLength={BIO_MAX}
          onBlur={() => {
            setFocused(false)
            const length = value.trim().length
            if (length > 0 && length < 12) setError("Write at least 12 characters.")
          }}
          onChange={(event) => {
            setValue(event.target.value)
            setError(null)
          }}
          onFocus={() => setFocused(true)}
          placeholder="A line or two about you"
          ref={areaRef}
          rows={2}
          value={value}
        />
        <p
          className={error ? "text-sm text-destructive" : "text-sm text-muted-foreground"}
          id="machine-bio-note"
          role={error ? "alert" : undefined}
        >
          {error ?? "Blur with a few words to fail the check, or pick any state below."}
        </p>
      </div>
    </StateMachineView>
  )
}

type MiniDeal = { id: string; name: string; amount: number }

const MINI_DEALS: MiniDeal[] = [
  { id: "bramble", name: "Bramble", amount: 24000 },
  { id: "ashford", name: "Ashford", amount: 52000 },
  { id: "vesper", name: "Vesper", amount: 18000 },
]

const miniHelper = createTableColumnHelper<MiniDeal>()

function MiniAmount({ value }: { value: number }) {
  const digits = `${Math.round(value / 1000)}k`
  return (
    <span className="inline-grid text-right tabular-nums">
      <span
        className="col-start-1 row-start-1 text-muted-foreground"
        style={{ opacity: "calc(1 - var(--split-amount-travel, 0))" }}
      >
        ${digits}
      </span>
      <span
        className="col-start-1 row-start-1"
        style={{ opacity: "var(--split-amount-travel, 0)" }}
      >
        USD {digits}
      </span>
    </span>
  )
}

const MINI_COLUMNS = miniHelper.columns([
  miniHelper.accessor("name", {
    id: "name",
    header: "Deal",
    meta: { icon: BriefcaseIcon },
  }),
  miniHelper.accessor("amount", {
    id: "amount",
    header: "Amount",
    meta: { icon: CurrencyDollarIcon, align: "end" },
    cell: (info) => <MiniAmount value={info.getValue()} />,
  }),
])

const SPLIT_BP = 360
const MINI_SPLITS: ColumnSplit[] = [
  { host: "name", guest: "amount", breakpoint: SPLIT_BP, width: 108 },
]

const WIDTH_FOR_SPLIT_STATE: Record<string, number> = {
  merged: 260,
  leaning: 332,
  "snapping-out": 370,
  split: 456,
  "pulling-back": 392,
  "snapping-in": 342,
}

function ColumnSplitMachineDemo({ machine }: { machine: Machine }) {
  const { state, last, history, pinned, take, select, reset, resume } = useMachine(machine, {
    timers: true,
  })
  const [width, setWidth] = useState(WIDTH_FOR_SPLIT_STATE.merged)

  const syncWidthForState = (target: string) => {
    const nextWidth = WIDTH_FOR_SPLIT_STATE[target]
    if (nextWidth !== undefined) setWidth(nextWidth)
  }

  const handleWidthSlider = (next: number) => {
    const prev = width
    setWidth(next)
    if (next < SPLIT_BP - 72) {
      select("merged")
    } else if (next < SPLIT_BP) {
      select(next < prev && prev >= SPLIT_BP ? "snapping-in" : "leaning")
    } else if (next <= SPLIT_BP + 72) {
      select(next >= prev && prev < SPLIT_BP ? "snapping-out" : "pulling-back")
    } else {
      select("split")
    }
  }

  const memoColumns = useMemo(() => MINI_COLUMNS, [])

  return (
    <StateMachineView
      history={history}
      last={last}
      machine={machine}
      onReset={() => {
        setWidth(WIDTH_FOR_SPLIT_STATE.merged)
        reset()
      }}
      onResume={resume}
      onSelectState={(id) => {
        syncWidthForState(id)
        select(id)
      }}
      onTake={(transition) => {
        syncWidthForState(transition.to)
        take(transition)
      }}
      pinned={pinned}
      state={state}
    >
      <div className="flex w-full flex-col items-center gap-3">
        <div className="flex w-full max-w-sm items-center gap-3">
          <span className="shrink-0 text-xs text-muted-foreground">Width</span>
          <div className="flex-1">
            <Slider
              formatValue={(v) => `${v}px`}
              max={480}
              min={240}
              onChange={(next) => handleWidthSlider(next as number)}
              size="compact"
              step={4}
              value={width}
            />
          </div>
          <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
            bp {SPLIT_BP}px
          </span>
        </div>

        <div className="w-full overflow-x-auto">
          <div
            className="mx-auto overflow-hidden rounded-lg border border-border bg-card transition-[width] duration-(--duration-fast)"
            style={{ width: `min(100%, ${width}px)` }}
          >
            <DataTable
              className="pb-1 [scrollbar-gutter:auto]"
              columns={memoColumns}
              data={MINI_DEALS}
              splits={MINI_SPLITS}
            />
          </div>
        </div>
      </div>
    </StateMachineView>
  )
}

export function MachineDemo({ id, slug }: { id: string; slug?: string }) {
  const machine = getMachine(id)
  if (!machine) return null
  switch (machine.id) {
    case "overlay":
      return (
        <OverlayDemo
          kind={slug === "sheet" || slug === "select" ? slug : "dialog"}
          machine={machine}
        />
      )
    case "menu":
      return <MenuMachineDemo machine={machine} />
    case "tooltip":
      return <TooltipDemo machine={machine} />
    case "drawer":
      return <DrawerDemo machine={machine} />
    case "lightbox":
      return <LightboxMachineDemo machine={machine} />
    case "sidebar":
      return <SidebarMachineDemo machine={machine} />
    case "button":
      return <ButtonMachineDemo machine={machine} />
    case "toggle-button":
      return <ToggleButtonMachineDemo machine={machine} />
    case "switch":
      return <SwitchMachineDemo machine={machine} />
    case "checkbox":
      return <CheckboxMachineDemo machine={machine} />
    case "radio-group":
      return <RadioGroupMachineDemo machine={machine} />
    case "tabs":
      return <TabsMachineDemo machine={machine} />
    case "slider":
      return <SliderMachineDemo machine={machine} />
    case "input":
      return <InputDemo machine={machine} />
    case "textarea":
      return <TextareaDemo machine={machine} />
    case "form":
      return <FormDemo machine={machine} />
    case "reveal":
      return <RevealDemo machine={machine} />
    case "empty-fix-flow":
      return <EmptyFixFlowMachineDemo machine={machine} />
    case "data-view":
      return <DataViewDemo machine={machine} />
    case "column-split":
      return <ColumnSplitMachineDemo machine={machine} />
    default:
      return null
  }
}

const EMPTY_MACHINE_COPY: Record<
  Exclude<EmptyStateStatus, "revealed">,
  { title: string; description: string }
> = {
  idle: {
    title: "Connect your calendar",
    description: "Meetings appear here once synced.",
  },
  loading: {
    title: "Connect your calendar",
    description: "Meetings appear here once synced.",
  },
  syncing: {
    title: "Syncing your calendar",
    description: "Fetching upcoming meetings.",
  },
  success: {
    title: "Calendar synced",
    description: "Your meetings are ready.",
  },
}

function EmptyFixFlowMachineDemo({ machine }: { machine: Machine }) {
  const { state, last, send, take, reset } = useMachine(machine)
  const status = state as EmptyStateStatus
  const copy =
    status === "revealed" ? EMPTY_MACHINE_COPY.success : EMPTY_MACHINE_COPY[status]

  return (
    <StateMachineView
      last={last}
      machine={machine}
      onReset={reset}
      onTake={take}
      state={state}
    >
      <div className="w-full max-w-sm">
        <EmptyState className="min-h-56" status={status}>
          <EmptyStateStage className="min-h-56 px-4 py-6">
            <EmptyStateBridge
              from={<CalendarDaysIcon />}
              to={<SparklesIcon />}
            />
            <EmptyStateHeader>
              <EmptyStateTitle render={<h3 />}>{copy.title}</EmptyStateTitle>
              <EmptyStateDescription>{copy.description}</EmptyStateDescription>
            </EmptyStateHeader>
            <EmptyStateActions>
              <EmptyStateAction
                loadingLabel="Connecting calendar"
                onClick={() => send("START")}
                size="sm"
              >
                Connect calendar
              </EmptyStateAction>
            </EmptyStateActions>
          </EmptyStateStage>
          <EmptyStateContent className="flex min-h-56 flex-col justify-center gap-2 px-4 py-6 text-sm">
            <div className="flex items-center justify-between border-b border-border pb-2">
              <span className="font-medium text-foreground">Design system review</span>
              <span className="text-muted-foreground">2:00 PM</span>
            </div>
            <div className="flex items-center justify-between pb-2">
              <span className="font-medium text-foreground">Registry tokens sync</span>
              <span className="text-muted-foreground">4:30 PM</span>
            </div>
            <Button
              className="self-start"
              onClick={() => send("RESET")}
              size="xs"
              variant="ghost"
            >
              Reset
            </Button>
          </EmptyStateContent>
        </EmptyState>
      </div>
    </StateMachineView>
  )
}
