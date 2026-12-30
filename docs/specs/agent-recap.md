# Agent Recap

What the agents did while you were away – the night as a small chart with a peak per event, then a board of what needs you, what failed and what's done, acted on right on the card

- Slug: `agent-recap`
- Section: Agents
- Public reference: https://www.affectui.com/components/agent-recap
- License of the reference: Pro public docs; source not used

## When to use

- The first thing people see when they come back to agents that kept working – in the morning, after a meeting, after a weekend
- A catch-up where the few things that need a decision come first and can be decided right there
- Showing that the agents were busy without making people read every step

## When not to use

- A live feed of what agents are doing right now – use Agent Monitor or Agent Lanes
- A full log with undo for every change – use Agent Ledger
- Decisions without the rest of the night – use Decision Inbox

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `events` | `RecapEvent[]` | – | { id, at, kind, title, detail?, logo?, count?, action?, doneLabel? } – everything that happened, any order |
| `kind` | `"needs" \ | "failed" \ | "done"` |
| `since / until` | `Date \ | string \ | number` |
| `onAction` | `(event, action: "primary" \ | "review") => void \ | Promise` |
| `onUndo / onRedo` | `(event) => void` | – | Undo on a card that was acted on or on something an agent did (a done card), and Redo after that |
| `limit` | `number` | `3` | Cards per lane at most – every lane keeps room for this many, so the three stay the same height however full they are |
| `replay` | `number` | `1800` | How long the night replays when it opens, in ms – 0 shows everything at once |
| `title` | `string` | `"While you were away"` | Heading |
| `locale` | `string` | – | For the times and counts |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Tab: Moves through the actions card by card – Review, then the main action (or Undo / Redo)
- Enter / Space: Runs the focused action; focus then moves to Undo, and back to the action after Undo

## Accessibility

- A section named by its heading; each lane has a heading with its count – of everything in it, also beyond the limit
- Every button says what it does to which task – "Approve: Refund $240 to Acme Corp" – so a screen reader never hears three bare Approves
- When an action finishes, a polite live region says so – "Approved: Refund $240 to Acme Corp" – and focus moves to Undo, so it never drops to the page
- Focusing anything in a card lights up its dot on the chart, the same as pointing at it; the chart itself is decorative and hidden from screen readers – everything on it is in the cards
- Every time is a <time> with the full date; empty lanes say so in words

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
