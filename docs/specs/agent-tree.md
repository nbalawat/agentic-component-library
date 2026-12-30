# Agent Tree

Who started whom – an orchestrator and its sub-agents as a live tree, with status, cost and time on every card, costs rolling up each branch, and branches that fold to one line

- Slug: `agent-tree`
- Section: Agents
- Public reference: https://www.affectui.com/components/agent-tree
- License of the reference: Pro public docs; source not used

## When to use

- Multi-agent runs where an orchestrator hands parts of a job to sub-agents – and those start their own
- Seeing at a glance which branch is still running, which one waits for you and which one is expensive
- A run overview next to a chat or a log – click a card to open what that agent did

## When not to use

- When things happened, in time order – use Agent Lanes
- One agent's steps – use Agent Plan or Agent Steering
- Handing tasks to agents yourself – use Delegate Board

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `root` | `TreeAgent` | – | { id, name, task, model?, avatar?, tools?, status, ask?, error?, cost?, started?, ended?, children? } – the whole tree, rebuilt as the run goes on; tools are small marks shown as overlapping tiles before the task |
| `status` | `"queued" \ | "running" \ | "waiting" \ |
| `cost` | `number` | – | Per agent, its own cost – a card with children shows the whole branch |
| `collapsed / defaultCollapsed` | `string[]` | `[]` | Ids of folded branches, controlled or uncontrolled |
| `onCollapsedChange` | `(collapsed: string[]) => void` | – | A branch was folded or opened |
| `ask / error` | `string` | – | Per agent – what a waiting agent needs you to decide, and what went wrong for a failed one; shown in the window behind "needs you" and "failed" |
| `onResolve` | `(agent, action: "approve" \ | "reject" \ | "retry" \ |
| `onSelect` | `(agent: TreeAgent) => void` | – | A click on a card – makes the cards clickable |
| `now` | `number` | `Date.now()` | The clock for running times – without it the tree ticks every second while an agent runs |
| `formatCost` | `(amount: number) => string` | `dollars, e.g. "$0.42"` | Formats every cost |
| `title` | `string` | `"Agents"` | Heading of the bar |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Tab: Moves between the fold buttons – and the cards, when onSelect is set
- Enter: On a card: selects it (onSelect)
- Enter / Space: Folds or opens the focused branch

## Accessibility

- The tree is a tree with groups; every agent is a treeitem labelled with its name and status, aria-expanded on branches
- Fold buttons name what they do, e.g. "Show 2 sub-agents of Researcher"
- "needs you" and "failed" are buttons with aria-expanded; their window is a dialog, the first answer is focused and Esc closes it
- The totals in the bar – agents, running, needs you, failed, cost – are announced politely when they change

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
