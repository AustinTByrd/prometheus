"use client"

import * as React from "react"

import {
  PlaygroundFigure,
  PlaygroundOptions,
  PlaygroundRow,
  PlaygroundStage,
} from "@/components/site/playground"
import { Button } from "@/components/ui/button"
import { PasswordInput } from "@/components/ui/password-input"

const SHAPES = [
  { value: "default", label: "Default" },
  { value: "pill", label: "Pill" },
] as const

const VARIANTS = [
  { value: "default", label: "Default" },
  { value: "filled", label: "Filled" },
] as const

type Shape = (typeof SHAPES)[number]["value"]
type Variant = (typeof VARIANTS)[number]["value"]

export function PasswordInputOverviewDemo() {
  const [shape, setShape] = React.useState<Shape>("pill")
  const [variant, setVariant] = React.useState<Variant>("default")
  const pillProp = shape === "pill" ? "\n  pill" : ""
  const variantProp = variant === "filled" ? `\n  variant="filled"` : ""

  return (
    <PlaygroundFigure
      code={`<PasswordInput
  autoComplete="current-password"
  defaultValue="prometheus-2026!"
  helperText="Changed 3 months ago"
  label="Password"${pillProp}${variantProp}
/>`}
    >
      <PlaygroundStage>
        <div className="w-full max-w-xs">
          <PasswordInput
            autoComplete="current-password"
            defaultValue="prometheus-2026!"
            helperText="Changed 3 months ago"
            label="Password"
            pill={shape === "pill"}
            variant={variant}
          />
        </div>
      </PlaygroundStage>
      <PlaygroundRow>
        <PlaygroundOptions
          label="Shape"
          onValueChange={setShape}
          options={SHAPES}
          value={shape}
        />
      </PlaygroundRow>
      <PlaygroundRow>
        <PlaygroundOptions
          label="Variant"
          onValueChange={setVariant}
          options={VARIANTS}
          value={variant}
        />
      </PlaygroundRow>
    </PlaygroundFigure>
  )
}

const STATES = [
  { value: "hidden", label: "Hidden" },
  { value: "revealed", label: "Revealed" },
  { value: "invalid", label: "Error" },
  { value: "readonly", label: "Read-only" },
  { value: "disabled", label: "Disabled" },
  { value: "empty", label: "Empty" },
] as const

type PasswordStateName = (typeof STATES)[number]["value"]

const STATE_CODE: Record<PasswordStateName, string> = {
  hidden: `<PasswordInput
  defaultValue="correct-horse-99"
  helperText="Changed 3 months ago"
  label="Password"
/>`,
  revealed: `<PasswordInput
  defaultValue="correct-horse-99"
  defaultVisible
  helperText="Changed 3 months ago"
  label="Password"
/>`,
  invalid: `<PasswordInput
  aria-describedby="password-error"
  defaultValue="hunter2"
  invalid
  label="Password"
/>`,
  readonly: `<PasswordInput
  defaultValue="sk_live_prometheus_9a8f"
  label="API secret"
  readOnly
/>`,
  disabled: `<PasswordInput
  defaultValue="correct-horse-99"
  disabled
  label="Password"
/>`,
  empty: `<PasswordInput
  label="New password"
  placeholder="At least 12 characters"
/>`,
}

export function PasswordInputStateDemo() {
  const [state, setState] = React.useState<PasswordStateName>("hidden")

  return (
    <PlaygroundFigure code={STATE_CODE[state]}>
      <PlaygroundStage>
        <div className="flex w-full max-w-xs flex-col gap-2">
          <PasswordInput
            aria-describedby={state === "invalid" ? "password-state-error" : undefined}
            autoComplete={state === "empty" ? "new-password" : "current-password"}
            defaultValue={
              state === "empty"
                ? undefined
                : state === "invalid"
                  ? "hunter2"
                  : state === "readonly"
                    ? "sk_live_prometheus_9a8f"
                    : "correct-horse-99"
            }
            defaultVisible={state === "revealed"}
            disabled={state === "disabled"}
            helperText={
              state === "hidden" || state === "revealed"
                ? "Changed 3 months ago"
                : undefined
            }
            invalid={state === "invalid"}
            key={state}
            label={
              state === "empty"
                ? "New password"
                : state === "readonly"
                  ? "API secret"
                  : "Password"
            }
            placeholder={state === "empty" ? "At least 12 characters" : undefined}
            readOnly={state === "readonly"}
          />
          {state === "invalid" ? (
            <p className="text-sm text-destructive" id="password-state-error">
              Password must be at least 12 characters.
            </p>
          ) : null}
        </div>
      </PlaygroundStage>
      <PlaygroundRow>
        <PlaygroundOptions
          label="State"
          onValueChange={setState}
          options={STATES}
          value={state}
        />
      </PlaygroundRow>
    </PlaygroundFigure>
  )
}

const SIZES = [
  { value: "sm", label: "sm · 28px" },
  { value: "default", label: "default · 32px" },
  { value: "lg", label: "lg · 36px" },
] as const

type Size = (typeof SIZES)[number]["value"]

export function PasswordInputSizeDemo() {
  const [size, setSize] = React.useState<Size>("default")

  return (
    <PlaygroundFigure
      code={`<PasswordInput size="${size}" defaultValue="prometheus-2026!" />
<Button size="${size}" variant="primary">Sign in</Button>`}
    >
      <PlaygroundStage>
        <div className="flex w-full max-w-sm items-center gap-2">
          <PasswordInput
            aria-label="Password"
            autoComplete="current-password"
            defaultValue="prometheus-2026!"
            size={size}
          />
          <Button size={size} variant="primary">
            Sign in
          </Button>
        </div>
      </PlaygroundStage>
      <PlaygroundRow>
        <PlaygroundOptions
          label="Size"
          onValueChange={setSize}
          options={SIZES}
          value={size}
        />
      </PlaygroundRow>
    </PlaygroundFigure>
  )
}
