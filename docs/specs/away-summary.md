# Away Summary

The “While you were away” card for a chat thread – how long you were gone, what needs you, what failed and what's done, with one action per row

- Slug: `away-summary`
- Section: Agents
- Public reference: https://www.affectui.com/components/away-summary
- License of the reference: Pro public docs; source not used

## When to use

- Coming back to a chat with an agent that kept working – the card sits in the thread right where you left off
- A short catch-up: what needs you first, then what failed, then what's done, each with one action
- A thread that should stay a thread – Got it folds the card into a one-line divider

## When not to use

- A full overnight recap with a chart and a board of what needs you – use Agent Recap
- Every message and request of many agents in one place – use Agent Inbox
- Approving one step of a run in detail – use Approval Gates

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `since` | `Date \ | number \ | string` |
| `items` | `AwayItem[]` | – | { id, title, kind, detail?, action? } – what happened, any order; what needs you comes first |
| `kind` | `"needs-you" \ | "failed" \ | "done"` |
| `action` | `string \ | false` |  |
| `onAction` | `(id, item) => void \ | Promise` |  |
| `onDismiss` | `() => void` | – | Got it was pressed – store that the person has seen it |
| `collapsed / defaultCollapsed` | `boolean` | `false` | Folded into the divider – controlled, or where it starts |
| `onCollapsedChange` | `(collapsed) => void` | – | Folded or opened from the card or the divider |
| `limit` | `number` | `5` | Rows before Show N more |
| `timeStyle` | `"duration" \ | "clock"` | `"duration"` |
| `now` | `Date \ | number` |  |
| `labels` | `Partial<AwaySummaryLabels>` | – | Every word on it – title, counts, actions, Show more, Got it, the divider |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Tab: Through the row actions in list order, then Show more and Got it
- Enter / Space: Runs the focused action; on Got it the card folds and focus moves to the divider; on the divider it opens again
- Esc: Inside the card: fold it – focus lands on the divider, and opening again brings it back to the action you left from (else the first action)
- Enter: On Show more: the rows grow open and focus moves to the first new row's action, so Tab reads on from there; Show less keeps focus on the button

## Accessibility

- A region named "While you were away" with a heading that says how long; the rows are a list
- Every action says which task – "Decide: Ingest pipeline" – and each row says its state in words, never color alone
- Got it and the divider are buttons with aria-expanded; the folded part is inert, so Tab never lands in it
- When an item changes, a polite live region says so – "Ingest pipeline: done. 1 needs you"
- Focus never drops to the page: a working button stays focusable (aria-disabled, not disabled), and when a row loses its button or the card folds from outside, focus moves to the next action or the divider

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
