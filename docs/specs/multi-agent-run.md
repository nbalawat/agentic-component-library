# Multi-Agent Run

Several lead agents working on one goal at once, each with its own subagents on a line below it, in a list of fixed height that follows the newest work

- Slug: `multi-agent-run`
- Section: Agents
- Public reference: https://www.affectui.com/components/multi-agent-run
- License of the reference: Pro public docs; source not used

## When to use

- One goal split between several lead agents, each handing work to its own subagents – a launch, a research run, a migration
- Watching parallel work come in live, in a chat, a side panel or a dashboard, without the layout growing around it
- When people should be able to stop the whole run with one button

## When not to use

- One lead with its subagents – use Agent Group
- Tasks with progress, priority and retries – use Agent Task Card
- Exact start and end times of each agent – use Agent Timing or Trace Waterfall

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | – | The goal all of them work on |
| `runs` | `AgentRun[]` | – | { id, title, lead, agents, result? } – one lead with its subagents each; result replaces the line under the title once all of them are done |
| `runs[].agents` | `RunAgent[]` | – | { id, name, logo?, color?, task?, state? } – state is "queued" (default), "working" or "done"; without a logo an agent's pixel mark |
| `state` | `"running" \ | "done" \ | "stopped"` |
| `startedAt / endedAt` | `number \ | Date` |  |
| `stats` | `{ label, value, icon? }[]` | – | Your own numbers next to the clock – two fit well |
| `height` | `number` | – | The list's height in px, 336 by default, at least 120 – more scrolls inside |
| `onStop` | `() => void` | – | "Stop" was pressed – without it there is no button while it runs |
| `onRestart` | `() => void` | – | "Run again" was pressed, once the run is over |
| `className` | `string` | – | An extra class on the root |

## Keyboard

- No keyboard table in the public docs.

## Accessibility

- The card is a section named by its title; every lead is a button that says whether its subagents are shown
- Each subagent reads as one line – "Cursor, at work: Wire the yearly toggle"; logos, lines and status icons are hidden from screen readers
- When the list scrolls it can be focused and moved with the arrow keys, Page Up / Down, Home and End
- Moving the focus into the list stops it from following, so nothing scrolls away under the keyboard; the arrow button jumps back to the newest agents
- Only the end of the run is announced, not every step
- A focus ring shows only for the keyboard

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
