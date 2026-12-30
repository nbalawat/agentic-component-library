# Plan vs Actual

An agent's plan against what really happens – every step's bar grows over its dashed planned ghost, overruns turn amber, and the expected finish moves away from the planned one

- Slug: `plan-vs-actual`
- Section: Agents
- Public reference: https://www.affectui.com/components/plan-vs-actual
- License of the reference: Pro public docs; source not used

## When to use

- Showing whether an agent's run keeps to its plan – and if not, which step made it late
- Plans with steps that wait for each other, where one overrun pushes everything after it
- Giving people an honest expected finish time while the run is still going

## When not to use

- Where the time and money of each call go – use Trace Waterfall
- Reviewing or editing the plan before it runs – use Agent Plan
- Several agents working side by side – use Agent Lanes

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `steps` | `PlanStep[]` | – | { id, title, plan, deps?, start?, end?, icon? } – list a step after the steps it waits for |
| `plan` | `number` | – | Per step – how long it was planned to take, in ms; the planned start follows from deps |
| `deps` | `string[]` | – | Per step – ids of the steps that have to finish first |
| `start / end` | `number` | – | Per step – when it really started and finished, in ms from the start of the run; leave end out while it runs, both while it waits |
| `now` | `number` | – | Where the run is, in ms from its start – running bars grow to it, waiting steps can't start before it |
| `task` | `string` | – | What the run is for – next to the heading |
| `formatTime` | `(ms: number) => string` | `0:42` | Formats the axis, the bars' numbers and the finish lines |
| `title` | `string` | `"Plan vs actual"` | Heading of the bar on top |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Tab: Moves through the steps – the focused one shows what it waits for and what waits for it

## Accessibility

- The steps are a list; each one is focusable and reads how long it took against the plan, or when it's expected to start
- Late and early are said in words as well as color – “+25s” and “25s behind”
- The chart itself is hidden from screen readers – the rows carry everything it shows

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
