"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroup,
  MenuItem,
  MenuLabel,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuShortcut,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from "@/components/ui/menu"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  DocsExample,
} from "@/components/site/docs-article"

const TIMEZONES = [
  { value: "pacific-honolulu", label: "Honolulu (UTC−10)" },
  { value: "america-anchorage", label: "Anchorage (UTC−9)" },
  { value: "america-los-angeles", label: "Los Angeles (UTC−8)" },
  { value: "america-denver", label: "Denver (UTC−7)" },
  { value: "america-chicago", label: "Chicago (UTC−6)" },
  { value: "america-new-york", label: "New York (UTC−5)" },
  { value: "america-sao-paulo", label: "São Paulo (UTC−3)" },
  { value: "europe-london", label: "London (UTC+0)" },
  { value: "europe-paris", label: "Paris (UTC+1)" },
  { value: "europe-athens", label: "Athens (UTC+2)" },
  { value: "asia-dubai", label: "Dubai (UTC+4)" },
  { value: "asia-kolkata", label: "Kolkata (UTC+5:30)" },
  { value: "asia-singapore", label: "Singapore (UTC+8)" },
  { value: "asia-tokyo", label: "Tokyo (UTC+9)" },
  { value: "australia-sydney", label: "Sydney (UTC+10)" },
  { value: "pacific-auckland", label: "Auckland (UTC+12)" },
]

export function ScrollableMenuDemo() {
  const [menuZone, setMenuZone] = React.useState("america-chicago")
  const [selectZone, setSelectZone] = React.useState<string>("america-chicago")

  return (
    <DocsExample caption="Open either menu and press ↑ or ↓ — scroll-padding-block keeps a 4px inset at the top and bottom scroll edges (clearing Select's scroll arrows).">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Menu>
          <MenuTrigger
            render={<Button variant="outlined">Scrollable menu</Button>}
          />
          <MenuContent align="start" className="max-h-52 w-56">
            <MenuRadioGroup onValueChange={setMenuZone} value={menuZone}>
              <MenuLabel>Timezone</MenuLabel>
              {TIMEZONES.map((zone) => (
                <MenuRadioItem key={zone.value} value={zone.value}>
                  {zone.label}
                </MenuRadioItem>
              ))}
            </MenuRadioGroup>
          </MenuContent>
        </Menu>

        <Select
          items={TIMEZONES}
          onValueChange={(next) => {
            if (next) setSelectZone(next)
          }}
          value={selectZone}
        >
          <SelectTrigger aria-label="Scrollable select" className="w-56">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="max-h-52">
            <SelectGroup>
              <SelectLabel>Timezone</SelectLabel>
              {TIMEZONES.map((zone) => (
                <SelectItem key={zone.value} value={zone.value}>
                  {zone.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
    </DocsExample>
  )
}

export function MenuDemo() {
  const [bookmarks, setBookmarks] = React.useState(true)
  const [urls, setUrls] = React.useState(false)
  const [person, setPerson] = React.useState("pedro")

  return (
    <DocsExample>
      <Menu>
        <MenuTrigger
          render={<Button variant="outlined">Open menu</Button>}
        />
        <MenuContent className="w-56" align="start">
          <MenuGroup>
            <MenuLabel>My Account</MenuLabel>
            <MenuItem>
              Profile
              <MenuShortcut>⇧⌘P</MenuShortcut>
            </MenuItem>
            <MenuItem>
              Billing
              <MenuShortcut>⌘B</MenuShortcut>
            </MenuItem>
            <MenuItem>
              Settings
              <MenuShortcut>⌘S</MenuShortcut>
            </MenuItem>
          </MenuGroup>
          <MenuSeparator />
          <MenuGroup>
            <MenuLabel>Appearance</MenuLabel>
            <MenuCheckboxItem
              checked={bookmarks}
              onCheckedChange={setBookmarks}
            >
              Show Bookmarks
            </MenuCheckboxItem>
            <MenuCheckboxItem checked={urls} onCheckedChange={setUrls}>
              Show Full URLs
            </MenuCheckboxItem>
          </MenuGroup>
          <MenuSeparator />
          <MenuRadioGroup value={person} onValueChange={setPerson}>
            <MenuLabel>People</MenuLabel>
            <MenuRadioItem value="pedro">Pedro Duarte</MenuRadioItem>
            <MenuRadioItem value="colm">Colm Tuite</MenuRadioItem>
          </MenuRadioGroup>
          <MenuSeparator />
          <MenuSub>
            <MenuSubTrigger>Invite users</MenuSubTrigger>
            <MenuSubContent>
              <MenuItem>Email</MenuItem>
              <MenuItem>Message</MenuItem>
              <MenuSeparator />
              <MenuItem>More…</MenuItem>
            </MenuSubContent>
          </MenuSub>
          <MenuSeparator />
          <MenuItem variant="destructive">Log out</MenuItem>
        </MenuContent>
      </Menu>
    </DocsExample>
  )
}
