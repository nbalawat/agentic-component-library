# Trace Waterfall

Where the time and money of an agent run go – every LLM call, tool call and sub-agent as a bar on a live timeline, with cost per step and the slowest call marked

- Slug: `trace-waterfall`
- Section: Agents
- Public reference: https://www.affectui.com/components/trace-waterfall
- License of the reference: Pro public docs; source not used

## When to use

- Debugging an agent run: how long each step took, where the time and the money went, which call is slow
- A run view next to a chat or a log – every LLM call, tool call and sub-agent as a bar on one timeline
- Live runs, where you want to watch spans start, grow and finish while the agent works

## When not to use

- Who started whom, at a glance – use Agent Tree
- Several agents side by side over the last half hour – use Agent Lanes
- One agent's plan as a checklist – use Agent Plan

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `root` | `TraceSpan` | – | { id, name, kind, status, start, end?, detail?, icon?, model?, tokensIn?, tokensOut?, cost?, input?, output?, error?, children? } – the whole run as a tree, rebuilt as it goes on |
| `kind` | `"agent" \ | "subagent" \ | "llm" \ |
| `status` | `"running" \ | "done" \ | "failed"` |
| `start / end` | `number` | – | Per span, in ms from the start of the run; leave end out while it runs |
| `detail` | `string` | – | Per span – a few muted words after the name, e.g. the model or the query |
| `icon` | `ReactNode` | – | Per span – a small mark, e.g. the model maker's or the tool's logo; defaults to a swatch in the kind's color |
| `cost / tokensIn / tokensOut` | `number` | – | Per span, its own – agents add up their children, so don't pre-sum |
| `input / output / error` | `string` | – | Per span – short previews shown in the details window |
| `now` | `number` | – | The clock in ms from the start of the run – e.g. a faster one for a demo or a replay |
| `startedAt` | `number` | – | When the run started (epoch ms) – without now, the component ticks its own clock from here while a span runs |
| `collapsed / defaultCollapsed` | `string[]` | `[]` | Ids of folded spans, controlled or uncontrolled |
| `onCollapsedChange` | `(collapsed: string[]) => void` | – | A span was folded or opened |
| `openId / defaultOpenId` | `string \ | null` | `null` |
| `onOpenChange` | `(id: string \ | null, span?: TraceSpan) => void` |  |
| `markSlowest` | `boolean` | `true` | Marks the slowest finished LLM or tool call with a small "Slowest" tag |
| `minRange` | `number` | `10000` | The shortest time the axis shows, in ms – it grows in round steps as the run gets longer |
| `formatCost` | `(amount: number) => string` | `dollars, e.g. "$0.042"` | Formats every cost |
| `title` | `string` | `"Trace"` | Heading of the bar; next to it the root's input (or name) |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Tab: Moves into the waterfall (one row is in the tab order) and on to the details window
- ArrowUp / ArrowDown: Moves between the rows; Home and End jump to the first and the last
- ArrowRight: Opens a folded span, or moves to its first child
- ArrowLeft: Folds an open span, or moves to its parent
- Enter / Space: Opens or closes the details of the focused span
- Esc: Closes the details

## Accessibility

- The rows are a tree: every span is a treeitem with its level, labelled with name, kind, status, duration and cost; aria-expanded on spans with children
- Roving focus – only one row is in the tab order, so the waterfall is a single stop
- The details window is a dialog labelled with the span's name, with a close button; Esc closes it and returns focus to the row
- The run's state in the bar (Live, Done, Failed) is announced politely when it changes
- Ticks, grid lines and the "now" line are decoration and hidden from assistive tech

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
