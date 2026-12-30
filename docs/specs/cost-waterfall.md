# Cost Waterfall

Where the money and tokens of an agent run go – every LLM call, tool call and sub-agent as a waterfall step, the most expensive on top, with a switch between cost and tokens

- Slug: `cost-waterfall`
- Section: Agents
- Public reference: https://www.affectui.com/components/cost-waterfall
- License of the reference: Pro public docs; source not used

## When to use

- Showing what an agent run cost, and which steps spent it – next to a chat, in a run log or on a billing page
- Finding the expensive step: the bars step across to the total, so the long ones are where the money went
- Live runs, where new steps appear and the totals climb while the agent works

## When not to use

- When each step ran and how long it took – use Trace Waterfall
- Who started whom, at a glance – use Agent Tree
- A budget or quota over days and weeks – use Usage Meter

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `steps` | `CostStep[]` | – | { id, name, kind, status, model?, detail?, icon?, tokensIn?, tokensOut?, cost?, duration?, input?, output?, error?, children? } – the run's steps in order, sub-agents hold theirs as children |
| `kind` | `"agent" \ | "llm" \ | "tool"` |
| `status` | `"running" \ | "done" \ | "failed"` |
| `cost / tokensIn / tokensOut` | `number` | – | Per step, its own – sub-agents add up their children, so don't pre-sum. A negative cost is a credit and steps the waterfall back |
| `duration` | `number` | – | Per step, in ms – how long it took or runs so far |
| `input / output / error` | `string` | – | Per step – the prompt and response, or the tool's input and output, shown when the row opens |
| `task` | `string` | – | What the run is about – muted next to the title |
| `status` | `"running" \ | "done" \ | "failed"` |
| `mode / defaultMode` | `"cost" \ | "tokens"` | `"cost"` |
| `onModeChange` | `(mode) => void` | – | The switch was used |
| `collapsed / defaultCollapsed` | `string[]` | `[]` | Ids of folded sub-agents, controlled or uncontrolled |
| `onCollapsedChange` | `(collapsed: string[]) => void` | – | A sub-agent was folded or opened |
| `openId / defaultOpenId` | `string \ | null` | `null` |
| `onOpenChange` | `(id: string \ | null, step?: CostStep) => void` |  |
| `maxHeight` | `number` | – | Long runs: the rows scroll past this height in px |
| `formatCost` | `(amount: number) => string` | `dollars, e.g. "$0.042"` | Formats every cost |
| `title` | `string` | `"Run cost"` | Heading of the bar |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Tab: Moves through the switch, the most expensive step and into the rows – the rows are one stop
- ArrowUp / ArrowDown: Moves between the rows; Home and End jump to the first and the last
- ArrowRight: Opens a folded sub-agent, or moves to its first step
- ArrowLeft: Folds an open sub-agent, or moves to its parent
- Enter / Space: Opens or closes the details of the focused step
- Esc: Closes the details and returns to the row – also from inside them

## Accessibility

- The rows are a tree: every step is a treeitem with its level, labelled with name, kind, status, cost, tokens and time; aria-expanded on sub-agents
- Roving focus – only one row is in the tab order, so the waterfall is a single stop
- The switch is two toggle buttons with aria-pressed in a labelled group
- "Most expensive" unfolds the step's sub-agents, opens it and moves focus to its row
- Long prompts and outputs scroll in their box and are then a tab stop, so the keyboard can scroll them
- The run's state (Live, Done, Failed) is announced politely when it changes; ticks and grid lines are hidden from assistive tech

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
