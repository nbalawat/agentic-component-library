# Agent Health Card

How reliably your agents run, as a two-line card with one strip of bars that splits into a strip per agent – with success rate, response time and what went wrong when

- Slug: `agent-health-card`
- Section: Agents
- Public reference: https://www.affectui.com/components/agent-health-card
- License of the reference: Pro public docs; source not used

## When to use

- Several agents that run all day – show at a glance whether they are doing well, and if not, which one isn't
- At the top of a dashboard or in a sidebar, folded to two lines until someone wants to know more
- To see whether a problem hit one agent or all of them at the same moment

## When not to use

- One failure in detail, with its cause and a way back – use Agent Incident Card
- What agents are working on right now – use Agent Monitor or Agent Fleet
- The steps of a single run – use Agent Swimlane Card

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `agents` | `HealthAgent[]` | – | { id, name, slots, status?, color?, logo? } – the pixel mark comes from the id, unless you pass a logo |
| `agents[].slots` | `HealthSlot[]` | – | { time, runs, failed, ms?, note? } – one stretch of time, the oldest first; time in ms since 1970, ms is the average response time, note says what happened |
| `agents[].status` | `"healthy" \ | "unstable" \ | "failing"` |
| `title` | `string` | – | Written from the agents' states by default, e.g. "All agents healthy" or "Research agent is failing" |
| `bars` | `number` | – | How many bars a strip has – 40 by default, at most 120; older slots are left out, of the numbers too |
| `open / defaultOpen` | `boolean` | – | Controlled, or open at the start |
| `onOpenChange` | `(open: boolean) => void` | – | The card was opened or folded |
| `className` | `string` | – | An extra class on the root |

## Keyboard

- No keyboard table in the public docs.

## Accessibility

- The two lines at the top are one button that says whether the card is open; Enter or Space opens and folds it
- Folded, the agents are out of reach for the keyboard and screen readers
- Tab goes to the strips: ← and → walk from bar to bar, ↑ and ↓ to the next agent at the same moment, Home and End to the ends, Esc lets go
- Each strip is a slider that says the time, how many runs failed and the note; the bar you are on stays the same when new ones come in
- A change of the title, such as an agent starting to fail, is announced; new bars are not
- The state is always a word too, never only a color
- A focus ring shows only for the keyboard

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
