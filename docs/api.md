# Owned library API

Import from `src/index.ts`. Components take plain data props. They do not fetch or own a run.

## Shared rules

- Stable ids drive identity, folding, animation, and announcements.
- Costs and tokens on a node are that node's own spend. Parents display the branch total.
- A retry is a new node with a new id. The failed node stays.
- Times are epoch milliseconds. Costs are numbers.
- Backends usually send a flat list with parent ids. Use `nestAgents` once per update.

## Agent Tree

`AgentTree` takes one `root: TreeAgent`.

- `status`: `queued | running | waiting | done | failed | stopped`
- `waiting` reads as Needs you
- `collapsed` / `defaultCollapsed` fold branches by id
- `onResolve(agent, action)` with `approve | reject | retry | dismiss`
- `onSelect(agent)` makes cards clickable
- `now` freezes the clock; without it the tree ticks every second while an agent runs
- `formatCost` defaults to dollars such as `$0.42`

Keyboard: Tab moves between fold buttons and cards, Enter selects a card, Enter or Space folds a branch, arrow keys move through tree items.

## Composition

- One orchestrator run belongs in Agent Tree.
- Many independent runs belong in a list or fleet view.
- Chat demos compose Chat Composer, Thinking State, Tool Call Card, and Approval Card.
