# Agent Incident Card

An agent that started failing as a two-line card whose small error line grows into a chart – with what changed right before, the failed runs and a button to roll it back

- Slug: `agent-incident-card`
- Section: Agents
- Public reference: https://www.affectui.com/components/agent-incident-card
- License of the reference: Pro public docs; source not used

## When to use

- One agent that suddenly fails more often – say what is wrong, since when and what changed right before
- When there is one clear way back: an earlier prompt, model or tool version
- In a list of incidents, a chat or a dashboard, folded to two lines until someone opens it

## When not to use

- Several agents side by side – use Agent Fleet or Agent Monitor
- Finding the cause among many – use Root Cause Tree
- One failed tool call in detail – use Tool Call Lens

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | – | What is wrong, in a few words |
| `agent` | `{ id, name, color? }` | – | Whose incident it is – its pixel mark comes from the id |
| `status` | `"ongoing" \ | "recovering" \ | "resolved"` |
| `points` | `{ time, value }[]` | – | The line; time in ms since 1970. New points at the end run in smoothly |
| `usual` | `number` | – | What is normal, as a dashed line with its value below the chart |
| `format` | `(value: number) => string` | – | How a value reads – percent of 0–1 by default |
| `startedAt / endedAt` | `number` | – | When it went wrong and when it was over, in ms – the time in between shows next to the clock |
| `changes` | `IncidentChange[]` | – | { id, time, label, kind? } – marks in the chart; kind is "change" (default) or "fix" |
| `cause` | `{ title, detail?, icon? }` | – | The likely cause in a box below the chart – with a pencil unless you pass an icon |
| `affected` | `number` | – | How many runs failed in all – the number of runs you pass by default |
| `runs` | `IncidentRun[]` | – | { id, label, error, icon? } – the first three are shown |
| `action` | `{ label, busy?, done? }` | – | The main button's texts – "Roll back", "Rolling back" and "Rolled back" by default |
| `onAction` | `() => void \ | Promise<unknown>` |  |
| `onViewRuns` | `() => void` | – | "View runs" was pressed – without it there is no such button |
| `open / defaultOpen` | `boolean` | – | Controlled, or open at the start |
| `onOpenChange` | `(open: boolean) => void` | – | The card was opened or folded |
| `className` | `string` | – | An extra class on the root |

## Keyboard

- No keyboard table in the public docs.

## Accessibility

- The two lines at the top are one button that says whether the card is open; Enter or Space opens and folds it
- Folded, the chart, the runs and the buttons are out of reach for the keyboard and screen readers
- The chart reads as one sentence – the value now, what is usual and each change with its time
- The main button says what it is doing ("Rolling back", "Rolled back") and can't be pressed twice
- "Recovering" and "resolved" are announced once; new points are not
- The status is always a word too, never only a color
- A focus ring shows only for the keyboard

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
