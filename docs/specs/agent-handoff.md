# Agent Handoff

A task passed from agent to agent like a relay – at every handoff what went along to the next one, and what got lost on the way

- Slug: `agent-handoff`
- Section: Agents
- Public reference: https://www.affectui.com/components/agent-handoff
- License of the reference: Pro public docs; source not used

## When to use

- Several agents work on tasks one after another – research, analysis, writing, review – and people need to see what each one passed on
- Debugging multi-agent pipelines: where did the context get lost?
- Letting people push a task on to a later agent and watch it travel down the relay

## When not to use

- Agents working side by side at the same time – use Agent Lanes
- Who started whom, as a hierarchy – use Agent Tree

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `agents` | `HandoffAgent[]` | – | In relay order: { id, name, model?, avatar?, description? } – each card shows what it's for and the task it's on, taken from tasks |
| `handoffs` | `Handoff[]` | – | What was handed over: { id, from, to, task, items } – each lands as a card in the column between from and to, latest on top; a new id sends light along its lines |
| `items` | `HandoffItem[]` | – | Per handoff: { id, label, kind?: "file" |
| `tasks` | `HandoffTask[]` | – | Every task: { id, title, logo?, status: "todo" |
| `onAssign` | `(task, agent) => void` | – | A handoff card was dropped on an agent to the right of its column – give that task to it and keep handoffs and tasks up to date. Cards only move on down the relay, never back |
| `onRestore` | `(handoff, item) => void` | – | Adds "Add back" to a lost item's card – pass it on after all |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Tab: Moves through the waiting tasks, the agents (while a task is picked up) and the handed-over items
- Enter / Space: Opens a card or an agent's task; with a card picked up, gives it to the focused agent; on a lost item: shows why, and Add back

## Accessibility

- Tasks can be given to an agent without dragging: double-tap a card, then tap an agent to its right
- Each column and each handoff's items are labelled lists; cards and lost items are buttons with aria-expanded

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
