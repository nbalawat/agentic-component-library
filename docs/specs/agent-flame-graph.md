# Agent Flame Graph

A multi-agent run's call stack as a flame graph – the orchestrator on top, then subagents and their LLM and tool calls, every block as wide as it took

- Slug: `agent-flame-graph`
- Section: Agents
- Public reference: https://www.affectui.com/components/agent-flame-graph
- License of the reference: Pro public docs; source not used

## When to use

- Seeing where a multi-agent run spent its time, tokens or money – the widest blocks are the answer, at every level
- Digging into one part of a run: click a subagent and it fills the width, with a breadcrumb back to the whole run
- Finding every call to one model or tool across the run – search lights them up and says how much of the run they took
- Watching a run while it works – the right edge keeps growing, failed calls can be retried from their card

## When not to use

- Reading each call's input and output row by row – use Trace Waterfall
- The critical path through parallel work – use Critical Path
- Which agent called which tool, as a network – use Tool Calls Network
- The hierarchy without numbers – use Agent Tree

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `root` | `FlameNode` | – | The run – { id, name, kind, start, end?, status?, tokens?, cost?, model?, tool?, detail?, error?, icon?, color?, children? } |
| `kind` | `"agent" \ | "llm" \ | "tool"` |
| `start / end` | `number` | – | In ms from the start of the run. Leave end out while it runs; with status "running" an end is how far it reaches for now |
| `tokens / cost` | `number` | – | A block's own – an agent's children are added on top. NaN and negatives count as nothing |
| `icon` | `ReactNode` | – | The model maker's or the tool's logo, 12px – also shown in the breadcrumb and the card |
| `now / startedAt` | `number` | – | The clock in ms from the start, or when the run started (epoch ms) for a clock of its own |
| `metric / defaultMetric / onMetricChange` | `"time" \ | "tokens" \ | "cost"` |
| `zoomId / defaultZoomId / onZoomChange` | `string \ | null` |  |
| `query / defaultQuery / onQueryChange` | `string` | – | The search – matches names, models, tools and details (agents by name) |
| `onRetry` | `(block: FlameNode) => void` | – | Offers Retry on failed blocks – in their card, or R on a focused failed block |
| `title / rootLabel` | `string` | – | The heading, and the first crumb of the breadcrumb ("Run") |
| `formatCost` | `(amount: number) => string` | – | Formats every cost – dollars by default |
| `className` | `string` | – | An extra class on the root |

## Keyboard

- No keyboard table in the public docs.

## Accessibility

- The graph is a tree with one block in the tab order; every block reads as its name, kind, status, time, tokens and cost
- ← and → move along a row, ↑ goes to the parent, ↓ to the first child, Home to the zoomed block
- Enter or Space zooms into the focused block (or out of the zoomed one); Esc and Backspace zoom out a level from anywhere but the search
- A focused block shows its card; on a failed block Tab moves into the card's Retry button, Shift Tab and Esc go back, R retries without the card
- The Time / Tokens / Cost switch is a radio group – the arrows change it
- The breadcrumb is a nav with the current level marked; the match count is a live status
- The search field firms up its edge instead of a ring; a focus ring shows only for the keyboard

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
