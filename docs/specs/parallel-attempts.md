# Parallel Attempts

An agent tries the same task several ways at once and the best one wins – every attempt races as a row with its model and live bar, gets a score, and the best is picked

- Slug: `parallel-attempts`
- Section: Agents
- Public reference: https://www.affectui.com/components/parallel-attempts
- License of the reference: Pro public docs; source not used

## When to use

- An agent tries a task several ways at once – different models, prompts or approaches – and the best result wins
- Best-of-N runs, where you want to see them race, compare their scores and keep the say in which one is used
- Code fixes, drafts or plans that are cheap to try in parallel and easy to score

## When not to use

- One run and where its time goes – use Trace Waterfall
- Many small tasks spread over workers – use Fan-out Grid
- A single decision the agent can't take alone – use Decision Tree

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `attempts` | `Attempt[]` | – | { id, name, approach, model?, icon?, status, progress?, step?, score?, note?, took?, cost? } – one per attempt, in the order the rows should show; name is usually the model, icon its logo (on a small tile before the name) |
| `status` | `"running" \ | "done" \ | "failed"` |
| `progress` | `number` | – | Per attempt, 0 to 1 – the bar's length while it runs (and where a failed one stopped) |
| `step` | `string` | – | Per attempt – what it does right now, shown on the right while it runs |
| `score` | `number` | – | Per attempt, 0–100 once done – the highest is marked Best and picked unless you pick another |
| `note` | `string` | – | Per attempt – one line about the outcome, or the error |
| `task` | `string` | – | What all of them try to do, next to the title |
| `picked` | `string \ | null` |  |
| `onPick` | `(attempt) => void` | – | Another attempt was picked with "Use this one" |
| `formatCost` | `(amount: number) => string` | `dollars` | Formats every cost |
| `title` | `string` | `"Best of N"` | Heading of the bar |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Tab: Moves to the finished attempts' "Use this one" buttons
- Enter / Space: Uses the focused attempt

## Accessibility

- The rows are a radiogroup labelled with the title; each finished attempt's button is a radio with its name and score
- Bars are decoration – what they show is in the text beside them

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
