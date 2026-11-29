"use client"

import * as React from "react"
import {
  ArrowPathIcon,
  CalendarDaysIcon,
  CloudArrowUpIcon,
  SparklesIcon,
  VideoCameraIcon,
} from "@heroicons/react/16/solid"
import { CloudArrowUpIcon as CloudArrowUpOutlineIcon } from "@heroicons/react/24/outline"

import {
  PlaygroundFigure,
  PlaygroundOptions,
  PlaygroundRow,
  PlaygroundStage,
} from "@/components/site/playground"
import { Avatar, AvatarStack } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  EmptyState,
  EmptyStateAction,
  EmptyStateActions,
  EmptyStateBackdrop,
  EmptyStateBridge,
  EmptyStateContent,
  EmptyStateDescription,
  EmptyStateHeader,
  EmptyStateStage,
  EmptyStateTitle,
  EmptyStateVisual,
  type EmptyStateStatus,
} from "@/components/ui/empty"

type MeetingItem = {
  id: string
  day: string
  time: string
  title: string
  tag: string
  tagColor: "sage" | "blue" | "amber" | "plum"
  attendees: string[]
}

const COMING_UP: MeetingItem[] = [
  {
    id: "m1",
    day: "Today",
    time: "2:00 PM",
    title: "Design system review",
    tag: "Live soon",
    tagColor: "sage",
    attendees: ["Ada Lovelace", "Grace Hopper", "Alan Turing"],
  },
  {
    id: "m2",
    day: "Today",
    time: "4:30 PM",
    title: "Registry tokens & dark surfaces",
    tag: "Calendar",
    tagColor: "blue",
    attendees: ["Margaret Hamilton", "Donald Knuth"],
  },
]

const EARLIER: MeetingItem[] = [
  {
    id: "m3",
    day: "Yesterday",
    time: "11:00 AM",
    title: "Q4 motion language sync",
    tag: "Notes ready",
    tagColor: "amber",
    attendees: ["Ada Lovelace", "Katherine Johnson", "Barbara Liskov", "Ken Thompson"],
  },
  {
    id: "m4",
    day: "Mon",
    time: "9:30 AM",
    title: "Weekly product triage",
    tag: "Recorded",
    tagColor: "plum",
    attendees: ["Grace Hopper", "Alan Turing"],
  },
]

const FIX_FLOW_COPY: Record<
  Exclude<EmptyStateStatus, "revealed">,
  { title: string; description: string }
> = {
  idle: {
    title: "Connect your calendar",
    description:
      "Sync your Google Calendar to keep upcoming meetings and notes in one place.",
  },
  loading: {
    title: "Connect your calendar",
    description:
      "Sync your Google Calendar to keep upcoming meetings and notes in one place.",
  },
  syncing: {
    title: "Syncing your calendar",
    description: "Your meetings will appear here once it's done.",
  },
  success: {
    title: "Calendar synced",
    description: "Your meetings are ready.",
  },
}

const STATUS_OPTIONS: { value: EmptyStateStatus; label: string }[] = [
  { value: "idle", label: "Idle" },
  { value: "loading", label: "Loading" },
  { value: "syncing", label: "Syncing" },
  { value: "success", label: "Success" },
  { value: "revealed", label: "Revealed" },
]

const FIX_FLOW_CODE = `const [status, setStatus] = useState<EmptyStateStatus>("idle")

<EmptyState status={status} onStatusChange={setStatus}>
  <EmptyStateStage>
    <EmptyStateBackdrop />
    <EmptyStateBridge from={<CalendarDaysIcon />} to={<SparklesIcon />} />
    <EmptyStateHeader>
      <EmptyStateTitle>{copy[status].title}</EmptyStateTitle>
      <EmptyStateDescription>{copy[status].description}</EmptyStateDescription>
    </EmptyStateHeader>
    <EmptyStateActions>
      <EmptyStateAction loadingLabel="Connecting calendar" onClick={runConnect}>
        Connect calendar
      </EmptyStateAction>
    </EmptyStateActions>
  </EmptyStateStage>

  <EmptyStateContent>
    <MeetingsSchedule />
  </EmptyStateContent>
</EmptyState>`

function MeetingSection({
  heading,
  items,
}: {
  heading: string
  items: MeetingItem[]
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <p className="px-2 text-xs font-medium text-muted-foreground">{heading}</p>
      <ul className="flex flex-col divide-y divide-border/70 rounded-xl border border-border/80 bg-surface-2/60">
        {items.map((meeting) => (
          <li
            className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-left"
            key={meeting.id}
          >
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border/80 bg-surface-3 text-muted-foreground">
                <VideoCameraIcon className="size-3.5" />
              </div>
              <div className="flex min-w-0 flex-col">
                <span className="truncate text-sm font-medium text-foreground">
                  {meeting.title}
                </span>
                <span className="text-xs text-muted-foreground">
                  {meeting.day} · {meeting.time}
                </span>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2.5">
              <Badge className="hidden sm:inline-flex" color={meeting.tagColor}>
                {meeting.tag}
              </Badge>
              <AvatarStack label={`${meeting.title} attendees`} max={3} size="xs">
                {meeting.attendees.map((person) => (
                  <Avatar key={person} name={person} />
                ))}
              </AvatarStack>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function EmptyFixFlowDemo() {
  const [status, setStatus] = React.useState<EmptyStateStatus>("idle")
  const timersRef = React.useRef<number[]>([])

  const clearTimers = React.useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id))
    timersRef.current = []
  }, [])

  React.useEffect(() => clearTimers, [clearTimers])

  const runFlow = React.useCallback(() => {
    clearTimers()
    setStatus("loading")
    timersRef.current.push(
      window.setTimeout(() => setStatus("syncing"), 700),
      window.setTimeout(() => setStatus("success"), 2500),
      window.setTimeout(() => setStatus("revealed"), 3550)
    )
  }, [clearTimers])

  const selectStatus = React.useCallback(
    (next: EmptyStateStatus) => {
      clearTimers()
      setStatus(next)
    },
    [clearTimers]
  )

  const activeCopy =
    status === "revealed" ? FIX_FLOW_COPY.success : FIX_FLOW_COPY[status]

  return (
    <PlaygroundFigure code={FIX_FLOW_CODE}>
      <EmptyState
        announcement={{
          loading: "Connecting your calendar",
          syncing: "Syncing your calendar. Your meetings will appear here once it's done.",
          success: "Calendar synced. Your meetings are ready.",
          revealed: "Calendar meetings loaded.",
        }}
        className="min-h-88"
        onStatusChange={selectStatus}
        status={status}
      >
        <EmptyStateStage className="min-h-88">
          <EmptyStateBackdrop rows={5} />
          <EmptyStateBridge
            from={<CalendarDaysIcon />}
            to={<SparklesIcon />}
          />
          <EmptyStateHeader>
            <EmptyStateTitle render={<h3 />}>{activeCopy.title}</EmptyStateTitle>
            <EmptyStateDescription>
              {activeCopy.description}
            </EmptyStateDescription>
          </EmptyStateHeader>
          <EmptyStateActions>
            <EmptyStateAction
              loadingLabel="Connecting calendar"
              onClick={runFlow}
            >
              Connect calendar
            </EmptyStateAction>
          </EmptyStateActions>
        </EmptyStateStage>

        <EmptyStateContent className="p-5 sm:p-6">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2 px-1">
              <div className="flex items-center gap-2">
                <h3 className="font-display text-xl text-foreground">
                  Meetings
                </h3>
                <Badge color="sage">Synced</Badge>
              </div>
              <Button
                onClick={() => selectStatus("idle")}
                size="xs"
                variant="ghost"
              >
                <ArrowPathIcon data-icon="inline-start" />
                Replay
              </Button>
            </div>
            <MeetingSection heading="Coming up" items={COMING_UP} />
            <MeetingSection heading="Earlier" items={EARLIER} />
          </div>
        </EmptyStateContent>
      </EmptyState>

      <PlaygroundRow label="State">
        <PlaygroundOptions
          label="Empty state phase"
          onValueChange={selectStatus}
          options={STATUS_OPTIONS}
          value={status}
        />
      </PlaygroundRow>
    </PlaygroundFigure>
  )
}

const IMPORT_COPY: Record<
  Exclude<EmptyStateStatus, "revealed">,
  { title: string; description: string }
> = {
  idle: {
    title: "No contacts imported",
    description: "Bring in a CSV file to populate your workspace directory.",
  },
  loading: {
    title: "No contacts imported",
    description: "Bring in a CSV file to populate your workspace directory.",
  },
  syncing: {
    title: "Importing contacts",
    description: "Checking addresses and matching existing teammates.",
  },
  success: {
    title: "14 contacts imported",
    description: "Your directory is ready to search.",
  },
}

const VISUAL_FLOW_CODE = `<EmptyState status={status}>
  <EmptyStateStage>
    <EmptyStateVisual icon={<CloudArrowUpOutlineIcon />} />
    <EmptyStateHeader>
      <EmptyStateTitle>{copy.title}</EmptyStateTitle>
      <EmptyStateDescription>{copy.description}</EmptyStateDescription>
    </EmptyStateHeader>
    <EmptyStateActions>
      <EmptyStateAction onClick={runImport}>Import CSV</EmptyStateAction>
    </EmptyStateActions>
  </EmptyStateStage>
  <EmptyStateContent>{/* Directory rows */}</EmptyStateContent>
</EmptyState>`

const IMPORTED_CONTACTS = [
  { name: "Ada Lovelace", role: "Founding engineer", team: "Core" },
  { name: "Grace Hopper", role: "Systems architect", team: "Platform" },
  { name: "Margaret Hamilton", role: "Flight software", team: "Reliability" },
] as const

export function EmptyVisualFlowDemo() {
  const [status, setStatus] = React.useState<EmptyStateStatus>("idle")
  const timersRef = React.useRef<number[]>([])

  const clearTimers = React.useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id))
    timersRef.current = []
  }, [])

  React.useEffect(() => clearTimers, [clearTimers])

  const runImport = React.useCallback(() => {
    clearTimers()
    setStatus("loading")
    timersRef.current.push(
      window.setTimeout(() => setStatus("syncing"), 600),
      window.setTimeout(() => setStatus("success"), 2000),
      window.setTimeout(() => setStatus("revealed"), 2950)
    )
  }, [clearTimers])

  const copy =
    status === "revealed" ? IMPORT_COPY.success : IMPORT_COPY[status]

  return (
    <PlaygroundFigure code={VISUAL_FLOW_CODE}>
      <EmptyState className="min-h-72" status={status}>
        <EmptyStateStage className="min-h-72">
          <EmptyStateVisual icon={<CloudArrowUpOutlineIcon />} />
          <EmptyStateHeader>
            <EmptyStateTitle render={<h3 />}>{copy.title}</EmptyStateTitle>
            <EmptyStateDescription>{copy.description}</EmptyStateDescription>
          </EmptyStateHeader>
          <EmptyStateActions>
            <EmptyStateAction
              loadingLabel="Preparing import"
              onClick={runImport}
            >
              <CloudArrowUpIcon data-icon="inline-start" />
              Import CSV
            </EmptyStateAction>
          </EmptyStateActions>
        </EmptyStateStage>

        <EmptyStateContent className="p-5 sm:p-6">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h3 className="font-display text-xl text-foreground">
                  Directory
                </h3>
                <Badge color="sage">14 contacts</Badge>
              </div>
              <Button
                onClick={() => {
                  clearTimers()
                  setStatus("idle")
                }}
                size="xs"
                variant="ghost"
              >
                <ArrowPathIcon data-icon="inline-start" />
                Replay
              </Button>
            </div>
            <ul className="divide-y divide-border/70 rounded-xl border border-border/80 bg-surface-2/60">
              {IMPORTED_CONTACTS.map((person) => (
                <li
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5"
                  key={person.name}
                >
                  <div className="flex items-center gap-3">
                    <Avatar name={person.name} size="sm" />
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-foreground">
                        {person.name}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {person.role}
                      </span>
                    </div>
                  </div>
                  <Badge>{person.team}</Badge>
                </li>
              ))}
            </ul>
          </div>
        </EmptyStateContent>
      </EmptyState>
    </PlaygroundFigure>
  )
}

const MOTION_MODES = [
  { value: "standard", label: "Standard motion" },
  { value: "reduced", label: "Reduced motion" },
] as const

type MotionMode = (typeof MOTION_MODES)[number]["value"]

export function EmptyReducedMotionDemo() {
  const [motionMode, setMotionMode] = React.useState<MotionMode>("reduced")
  const [status, setStatus] = React.useState<EmptyStateStatus>("idle")
  const timersRef = React.useRef<number[]>([])

  const clearTimers = React.useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id))
    timersRef.current = []
  }, [])

  React.useEffect(() => clearTimers, [clearTimers])

  const runFlow = React.useCallback(() => {
    clearTimers()
    setStatus("loading")
    timersRef.current.push(
      window.setTimeout(() => setStatus("syncing"), 550),
      window.setTimeout(() => setStatus("success"), 1800),
      window.setTimeout(() => setStatus("revealed"), 2700)
    )
  }, [clearTimers])

  const activeCopy =
    status === "revealed" ? FIX_FLOW_COPY.success : FIX_FLOW_COPY[status]

  return (
    <PlaygroundFigure>
      <PlaygroundStage className="block p-0">
        <EmptyState
          className="min-h-72"
          reducedMotion={motionMode === "reduced"}
          status={status}
        >
          <EmptyStateStage className="min-h-72">
            <EmptyStateBridge
              from={<CalendarDaysIcon />}
              to={<SparklesIcon />}
            />
            <EmptyStateHeader>
              <EmptyStateTitle render={<h3 />}>
                {activeCopy.title}
              </EmptyStateTitle>
              <EmptyStateDescription>
                {activeCopy.description}
              </EmptyStateDescription>
            </EmptyStateHeader>
            <EmptyStateActions>
              <EmptyStateAction
                loadingLabel="Connecting calendar"
                onClick={runFlow}
              >
                Connect calendar
              </EmptyStateAction>
            </EmptyStateActions>
          </EmptyStateStage>

          <EmptyStateContent className="flex min-h-72 flex-col items-center justify-center gap-3 p-6 text-center">
            <Badge color="sage">Synced</Badge>
            <h3 className="font-display text-xl text-foreground">
              Meetings ready
            </h3>
            <p className="max-w-xs text-sm text-muted-foreground">
              With reduced motion enabled, blur, scale, vertical travel, and
              looping stream motion settle into instant opacity fades.
            </p>
            <Button
              onClick={() => {
                clearTimers()
                setStatus("idle")
              }}
              size="sm"
              variant="outlined"
            >
              <ArrowPathIcon data-icon="inline-start" />
              Replay
            </Button>
          </EmptyStateContent>
        </EmptyState>
      </PlaygroundStage>

      <PlaygroundRow label="Motion">
        <PlaygroundOptions
          label="Motion preference"
          onValueChange={setMotionMode}
          options={MOTION_MODES}
          value={motionMode}
        />
      </PlaygroundRow>
    </PlaygroundFigure>
  )
}
