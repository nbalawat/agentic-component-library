# Critical Path

An agent run's spans on a timeline, one lane per agent – the critical path that decides when the run ends in full tint, and drag a span to see a what-if

- Slug: `critical-path`
- Section: Agents
- Public reference: https://www.affectui.com/components/critical-path
- License of the reference: Pro public docs; source not used

## When to use

- Showing what decided when an agent run ended – the chain of spans the run waited on, across agents
- Asking what-if: would the run end sooner if this step were faster, or if it ran on another agent?
- Finding where to optimize – spans with slack can get slower for free, spans on the critical path can't

## When not to use

- Every span nested under its parent with tokens and cost – use Trace Waterfall or Agent Flame Graph
- Who hands work to whom while a run is live – use Handoff Swimlanes
- How the run went against the plan – use Plan vs Actual

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `lanes` | `CriticalLane[]` | – | One per agent, top to bottom – { id, name, model?, logo?, color?, person? } |
| `spans` | `CriticalSpan[]` | – | { id, name, lane, kind, duration, start?, deps?, logo?, detail?, failed? } – durations and starts in ms from the start of the run |
| `kind` | `"llm" \ | "tool" \ | "agent"` |
| `deps` | `string[]` | – | The spans it waits for – it starts when the last of them ends. A lane runs its spans one after another on top of that |
| `start` | `number` | – | When it really started – a wait after it could have started is kept in every what-if; leave it out to start as soon as possible |
| `title` | `string` | – | The run's name in the head – "Agent run" by default |
| `step` | `number` | – | How much ⇧← / ⇧→ change a span, in ms – 500 by default |
| `hint` | `ReactNode \ | false` |  |
| `onChange` | `(whatIf) => void` | – | After every edit and on reset – { durations, lanes, end, baseEnd, critical } |
| `formatDuration` | `(ms) => string` | – | Formats every duration – "3.4 s", "1m 42s" by default |
| `className` | `string` | – | An extra class on the root |

## Keyboard

- No keyboard table in the public docs.

## Accessibility

- The spans are one tab stop: ← and → move along a lane, ↑ and ↓ to the nearest span on the next lane, Home and End to the first and last on a lane
- Enter or Space opens and closes the focused span's card; Esc closes it and focus stays on the span
- ⇧← and ⇧→ shorten and lengthen the focused span in steps – the keyboard's way to drag its end; ⌥↑ and ⌥↓ move it to the lane above or below
- R on a span resets the what-if; the Reset button does too and hands focus to the timeline when it turns off
- Every span reads as its name, agent, duration, what it was before and its slack – "translate, Translator, 20 s, was 22 s, 0.4 s slack"
- What an edit did is announced once it lands – "Run ends 1.6 s earlier. Critical path: plan, search_code, …"
- A focus ring shows only for the keyboard – clicks and drags never leave one, and a drag never selects

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
