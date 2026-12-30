# Latency Range

How fast an agent answers, hour by hour, like a blood-pressure chart – every hour as a bar from p50 to p95, pink above the target, the latest large and in blue

- Slug: `latency-range`
- Section: Agents
- Public reference: https://www.affectui.com/components/latency-range
- License of the reference: Pro public docs; source not used

## When to use

- How fast an agent answers over the day – the typical time and the slow tail – and whether it stays under a target
- A dashboard tile next to other agent tiles, live as new hours come in

## When not to use

- Where the time of one run goes, step by step – use Trace Waterfall
- How long each agent takes for its part – use Agent Timing

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `points` | `LatencyPoint[]` | – | { label, p50, p95, runs? } – oldest first, the last one is now; labels must be unique, they keep the bars in place as new hours come in |
| `target` | `number` | – | The p95 to stay under, in ms – a pink line; the part of a bar above it runs from pink to orange |
| `title` | `string` | `"Latency Range"` | Heading on the frame |
| `icon` | `ReactNode` | – | A small mark before the title – defaults to a pulse, in pink |
| `actionLabel / onAction` | `string / () => void` | `"Open"` | The button on the top right – it shows when onAction is given |
| `formatMs` | `(ms: number) => string` | `"840ms" / "2.4s"` | Formats every time |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Tab: Moves into the chart (one stop) and on to Open
- ArrowLeft / ArrowRight: Walks the hours and shows each one's numbers; Home and End jump to the oldest and now
- Esc: Lets go of the hour

## Accessibility

- The chart is a single tab stop; the hour you're on is its description, with p50, p95 and runs
- Above the target is said in words, not only in pink

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
