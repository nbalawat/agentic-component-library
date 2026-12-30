# Tool Call Lens

Every tool call an agent made as a bar over time and latency – mark a window to see its p95, results and calls, and the agent explains what happened

- Slug: `tool-call-lens`
- Section: Agents
- Public reference: https://www.affectui.com/components/tool-call-lens
- License of the reference: Pro public docs; source not used

## When to use

- An agent that calls tools, and you want to see at a glance when its calls got slow or failed
- Finding a bad stretch: mark it, read its p95 against the usual one, and let the agent say what happened
- An incident review – the burst stands out in the chart, the note next to it explains it

## When not to use

- A single tool call with its arguments and result – use Tool Call Card
- The steps of one run over time – use Trace Waterfall
- How fast an agent answers, hour by hour, against a target – use Latency Range
- Which agent did what when in a multi-agent run – use Agent Timing

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `calls` | `ToolCall[]` | – | Every call – { t, ms, outcome?, tool? }: when it ran (ms), how long it took, how it ended and which tool it was |
| `outcome` | `"ok" \ | "slow" \ | "error" \ |
| `slowAfter` | `number` | – | From how many ms a call without an outcome counts as slow – 500 by default |
| `title / subtitle` | `string` | – | The card's title and whose calls they are – "Tool calls" by default |
| `agent` | `string` | – | The agent's id – its pixel mark sits next to the title and to what it writes |
| `start / end` | `number` | – | The period shown, as timestamps in ms – the first and last call when left out |
| `previousP95` | `number` | – | The p95 of the period before, ms – for the change next to the big number while nothing is marked |
| `notes` | `ToolCallNote[]` | – | What the agent knows about stretches of time, each { from, to, text } – said when a marked window covers most of one |
| `explain` | `(w: ToolCallWindow) => string \ | null` |  |
| `intro` | `{ from: number; to: number }` | – | A window that opens by itself once, after the calls have come in |
| `ranges` | `ToolCallRange[]` | – | The periods on the switch, each { id, label, long? } – 24h, 7d and 30d by default |
| `range / onRangeChange` | `string / (id: string) => void` | – | The picked period and what happens when another is picked – uncontrolled when left out |
| `timeZone` | `string` | – | The zone for times on the axis and in the window – the viewer's by default |
| `className` | `string` | – | An extra class on the root |

## Keyboard

- No keyboard table in the public docs.

## Accessibility

- The chart is one group with a sentence: how many calls, the p95 and the errors – and how to mark a window
- Enter on the chart marks a window and focuses its start; its two edges are sliders – arrow keys move them, Shift moves further, Home and End go to the ends, Esc clears
- What the agent writes is read out once it is done, not letter by letter
- The period switch is a radio group; the result tags are toggle buttons with aria-pressed
- The rolling digits are hidden from screen readers; every number is also read as words
- Colors only add to the words – every tag names its result and has its own icon

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
