# Agent Time Split

Where an agent's time went – working, tool calls, waiting on you and idle – as a strip of thin ticks under the total, with every part's time and share below

- Slug: `agent-time-split`
- Section: Agents
- Public reference: https://www.affectui.com/components/agent-time-split
- License of the reference: Pro public docs; source not used

## When to use

- Where an agent's time went over a day or a week – working, waiting on you, idle – and how much it waited on people
- A dashboard tile next to other agent chart cards

## When not to use

- How long each agent of a run took for its part – use Agent Timing
- Where the time of one run goes, step by step – use Trace Waterfall

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `slices` | `TimeSlice[]` | – | { id, label, ms, color? } – in the order they read; colors default to blue, purple, pink, amber, then gray |
| `live` | `boolean` | – | The agent is at work right now – the last tick of the first part shimmers |
| `ticks` | `number` | `60` | How many ticks the strip has (12–160); every part with time gets one at least |
| `title` | `string` | `"Agent Time Split"` | Heading on the frame |
| `icon` | `ReactNode` | – | A small mark before the title – defaults to a stopwatch, in purple |
| `actionLabel / onAction` | `string / () => void` | `"Open"` | The button on the top right – it shows when onAction is given |
| `formatDuration` | `(ms: number) => string` | `"38h 48m"` | Formats every time |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Tab: Moves through the parts – each one keeps its ticks while the rest steps back – and on to Open

## Accessibility

- Every part is a stop that reads its name, time and share; the strip itself is decoration
- Shares always add up to the strip, so no part is lost to rounding

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
