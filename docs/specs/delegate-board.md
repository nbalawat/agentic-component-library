# Delegate Board

Hand work to your agents by dragging it onto them – each agent previews its new “busy until” time, or switch to Auto and every new task goes to whoever is free first

- Slug: `delegate-board`
- Section: Agents
- Public reference: https://www.affectui.com/components/delegate-board
- License of the reference: Pro public docs; source not used

## When to use

- People hand tasks to a team of agents and want to see who is free and how long each one is busy
- Re-balancing work between agents: move a queued task to someone with more room
- Showing an automatic routing suggestion before it happens (suggestion prop)
- Weighing time against money: a fast, pricey model or a slower, cheaper one (rate on each agent)

## When not to use

- Watching what agents are doing right now over time – use Agent Lanes
- Approving single results – use Approval Card or Agent Inbox
- Assigning people in a project tool – this one is about agents, their models and queues

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `agents` | `DelegateAgent[]` | – | { id, name, model?, avatar?, current?, rate? } – current: minutes left on the task it runs now, for the Busy until time; rate: cost per minute of work, shown after the model, as the price of a hand-off and as the total in the queues |
| `formatCost` | `(amount: number) => string` | `dollars, e.g. "$0.60"` | Formats every cost – swap in your currency or credits |
| `tasks` | `DelegateTask[]` | – | { id, title, estimate (minutes), tools?, agentId? }. In each queue the first task is the running one; past three, a +N chip lists the rest in a tooltip on hover or focus |
| `onAssign` | `(taskId: string, agentId: string \ | null) => void` |  |
| `mode / defaultMode` | `"auto" \ | "manual"` | `"manual"` |
| `onModeChange` | `(mode: DelegateMode) => void` | – | The Auto switch was turned on or off |
| `suggestion` | `{ taskId, agentId } \ | null` |  |
| `now` | `number` | `Date.now()` | The clock for the Busy until times |
| `title` | `string` | `"Delegate"` | Heading in the bar |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Enter: Picks up the focused task; Enter again hands it to the highlighted agent
- ↑ / ↓: Chooses the agent while a task is picked up
- 1–9: Hands the focused task to that agent at once (the numbers show next to the names)
- Esc: Puts a picked-up task back

## Accessibility

- Unassigned and Agents are labelled sections; every queue is a list named after its agent
- Tasks are buttons described by how to move them; every hand-off is announced politely ("Write release notes → Writer")
- Dragging is never the only way: keyboard pick-up, number keys and Auto do the same; Auto is a switch (role switch) labelled by its word

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
