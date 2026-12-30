# Confidence Gate

Where to draw the line between what an AI decides on its own and what a person checks – every decision on a score scale, and a threshold you drag across them

- Slug: `confidence-gate`
- Section: Agents
- Public reference: https://www.affectui.com/components/confidence-gate
- License of the reference: Pro public docs; source not used

## When to use

- A model that makes the same kind of decision again and again – the intent of a support ticket, a field from a document, a yes or no – and you have to decide when it may act on its own
- Showing a team what a threshold costs and buys: how much runs by itself, how often that is right, and how many mistakes a person still catches
- A settings page or a review of a model, where someone tunes the threshold on real, recent decisions instead of a number in a config file

## When not to use

- One decision on its way through rules and actions – use Decision Loop
- The steps a single request goes through – use Decision Pipeline
- A person approving one action right now – use Approval Card
- Scores of a model over a test set – use Eval Scorecard

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `decisions` | `GateDecision[]` | – | The latest decisions, oldest first – the last one is the newest and is shown in the input card |
| `score` | `number` | – | How sure the model was, 0 to 1 – picks the column of its square |
| `correct` | `boolean` | – | Known afterwards: whether the decision was right – a wrong one is a red square; leave it out while unknown |
| `title / text / source / output` | `string / string / { name, logo? } / { name, value }` | – | What came in, where from, and the model's typed answer ("intent: refund") – shown for the newest decision |
| `model` | `{ id?, name, subtitle? }` | – | The model that decides – its pixel mark comes from the id (or the name) |
| `auto` | `{ label, via?, logo? }` | – | Where a decision at or above the threshold goes – a blue bolt unless you pass a logo |
| `review` | `{ label, via?, logo? }` | – | Who looks at a decision below the threshold – a pink person mark unless you pass a logo |
| `threshold / defaultThreshold` | `number` | – | The line, controlled or uncontrolled – 0.85 by default, in steps of 0.01 |
| `onThresholdChange` | `(threshold) => void` | – | The line was dragged or moved with the keyboard |
| `min` | `number` | – | The lowest score on the scale – 0.5 by default; lower scores sit in the first column |
| `window` | `number` | – | How many of the latest decisions are shown and counted – 80 by default |
| `className` | `string` | – | An extra class on the root |

## Keyboard

- No keyboard table in the public docs.

## Accessibility

- The threshold is a real range input over the chart: arrow keys move it by 0.01, Home and End jump to the ends, and its value says how much then runs on its own
- A focus ring shows on the threshold's value only for the keyboard
- A polite live region says each new decision, its score and where it went
- The numbers are read as plain text; the rolling digits are hidden from screen readers
- Colors only add to the words – the sides are named over the chart and on the two cards

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
