# Agent Fleet

Several agents side by side – each card sums up its sub-agents, and a click opens its tree to the right while the last one folds back into its card

- Slug: `agent-fleet`
- Section: Agents
- Public reference: https://www.affectui.com/components/agent-fleet
- License of the reference: Pro public docs; source not used

## When to use

- Several agents working at the same time – a launch, the support queue, a release – each with sub-agents of its own
- Seeing at a glance which agent needs you, which one failed and what the whole fleet costs – without every tree open at once
- A fleet overview on a dashboard: one tree open, the others folded to a single card

## When not to use

- One run with one orchestrator – use Agent Tree
- When things happened, in time order – use Agent Lanes
- Handing tasks to agents yourself – use Delegate Board

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `agents` | `FleetAgent[]` | – | { id, name, task, model?, avatar?, tools?, status, steps?, cost?, started?, ended?, children? } – the main agents, each with its sub-agents; pass them again whenever something changes; tools are small marks shown as overlapping tiles before the task |
| `steps` | `FleetStep[]` | – | Per sub-agent, { title, status?, tool?, took? } – the tasks it worked through; a click on its card opens them in a small window |
| `status` | `"queued" \ | "running" \ | "waiting" \ |
| `cost` | `number` | – | Per agent, its own cost – a main agent shows its whole branch, the bar the whole fleet |
| `open / defaultOpen` | `string \ | null` | `the first agent` |
| `onOpenChange` | `(id: string \ | null) => void` |  |
| `ask / error` | `string` | – | Per sub-agent – what a waiting one needs you to decide, and what went wrong for a failed one; shown at the top of its window above Approve and Reject, or Retry and Dismiss |
| `onResolve` | `(agent, action: "approve" \ | "reject" \ | "retry" \ |
| `onSelect` | `(agent: FleetAgent) => void` | – | A click on a sub-agent – makes the sub-agent cards clickable; one with steps opens its tasks window as well |
| `now` | `number` | `Date.now()` | The clock for running times – without it the cards tick every second while an agent runs |
| `formatCost` | `(amount: number) => string` | `dollars, e.g. "$0.42"` | Formats every cost |
| `title` | `string` | `"Agents"` | Heading of the bar |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- ↑ / ↓: Moves between the main agents
- Home / End: Jumps to the first or the last main agent
- Enter / Space: On a main agent: opens its tree, or folds it when it's open – on a sub-agent: opens or closes its tasks window
- Tab: Moves on into the open tree's cards – those with steps, an answer to give or onSelect; in an answer window, Approve or Retry has focus and Tab reaches the other
- Esc: Closes the tasks window and puts focus back on its card

## Accessibility

- Every main agent is a button with aria-expanded, pointing at the open tree with aria-controls
- The open tree is a tree labelled "Sub-agents of …"; every sub-agent is a treeitem labelled with its name and status
- The totals in the bar – agents, running, needs you, cost – are announced politely when they change
- Status is never color alone: every card spells it out, and the phrase under each main agent says what the ring shows
- The small Answer or Resolve button on a card is a pointer shortcut – keyboard users open the same window from the card itself
- A sub-agent with steps, or one that needs you or failed, has aria-haspopup and aria-expanded; its tasks window is a dialog labelled "Tasks of …", closed by Esc or a click elsewhere

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
