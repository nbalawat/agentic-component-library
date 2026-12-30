# Decision Card

An agent's question, asked the way Claude asks one – its own card above the chat composer with numbered options, Approve / Decline, previews and a row for your own words

- Slug: `decision-card`
- Section: Agents
- Public reference: https://www.affectui.com/components/decision-card
- License of the reference: Pro public docs; source not used

## When to use

- An agent in a chat needs one answer from you before it goes on – which option, approve or not, which variant
- Several tasks wait on you at once: one card with a pager, right where you type
- You want answers by keyboard – 1–5, arrows, Enter – without leaving the chat

## When not to use

- Many open decisions across agents, worked through as a list – use Decision Inbox
- Approving tool calls, file changes or messages with their diff or arguments – use Approval Gates
- Steering a run while it works – use Agent Steering

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `decisions` | `Decision[]` | – | The open decisions, oldest first – an answered one leaves the card at once; drop it from the array in onDecide |
| `onDecide` | `(id: string, answer: DecisionAnswer) => void` | – | An answer: { option } for a row or tile, { text } for your own words, "approve" or "decline" |
| `onLater` | `(id: string) => void` | – | Later or Esc folded the card to one line |
| `defaultFolded` | `boolean` | `false` | Start folded to "2 decisions waiting · Show" |
| `reveal` | `number` | – | Change it to bring the card up – it unfolds, pulses gray once and focuses the selected row |
| `labels` | `Partial<DecisionCardLabels>` | – | Every text, e.g. needsYou, later, show, recommended, approve, decline, own, waiting(n), of(i, n) |
| `className` | `string` | – | Extra class on the root |
| `Decision` | `{ id, question, task?, kind?, options?, facts? }` | – | kind: "decision" (default) |

## Keyboard

- 1 / – / 5: Answer with that row at once; the next number goes into the field
- Home / End: First or last row
- ↑ / ↓: Move between the rows (← → on tiles); ↓ from the last row goes into the field, ↑ from an empty field back
- Enter / Space: Answer with the row in focus; in the field, Enter sends your own words
- Esc: Later – folds the card to one line

## Accessibility

- The card is a group labelled by the question; the rows are a listbox with one tab stop that moves with the arrows
- Every row says its number key (aria-keyshortcuts); Later says Escape
- Answers and Later are announced politely – what you picked and how many still wait
- Focus rings show only for the keyboard (:focus-visible); the field for your own words gets no ring, only a firmer edge
- After an answer the focus moves to the next decision, the pager arrows keep it while you page, Later moves it to Show and Show back to the row – it never falls back to the page, even when your array drops the decision in focus
- After the last answer the card folds away and can't know your composer: move the focus there yourself in onDecide, e.g. if (open.length === 1) composerRef.current?.focus()

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
