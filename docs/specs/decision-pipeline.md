# Decision Pipeline

One request through a chain of small, typed model calls – extract, check, infer, route – with each value travelling on the line to the next and what the run cost

- Slug: `decision-pipeline`
- Section: Agents
- Public reference: https://www.affectui.com/components/decision-pipeline
- License of the reference: Pro public docs; source not used

## When to use

- Showing how one request runs through a chain of small, typed model calls – extract, check, infer, route – and where it ends
- Making the value each step hands on visible: it travels along the line to the next card and stays there
- Showing what a run cost and how long it took, step by step and added up

## When not to use

- One decision with rules between it and the action – use Decision Loop
- Pulling fields out of a document and pointing to their words – use Source Map
- Sending requests to the agents that handle them – use Agent Router

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `steps` | `PipeStep[]` | – | { id, label, kind, ask? } – kind (extract, check, infer, route or your own) picks the icon and the line under the name |
| `runs` | `PipeRun[]` | – | { id, title, text?, source?, results, action } – played one after another |
| `runs[].results` | `Record<string, PipeResult>` | – | Per step id: { value, score?, wire?, missing?, ask?, ms, cost } – ms in milliseconds, cost in dollars |
| `runs[].action` | `{ label, status, via?, logo?, person? }` | – | Where the run ends – an action with its logo, or a person |
| `autoPlay` | `boolean` | – | Plays the runs one after another – on by default; reduced motion shows each one finished |
| `className` | `string` | – | An extra class on the root |

## Keyboard

- No keyboard table in the public docs.

## Accessibility

- Each step and the action is a button – Enter opens a small tray with what came in and what went on, Esc or a click outside closes it
- Pause stops the runs; paused, Previous and Next sit right after it in the Tab order
- Every step says whether it is waiting, working, done or skipped
- Once a run is done it's announced – "Charged twice for my plan: Refund $38, Refunded – 4 calls in 1.40 ms for $0.00006"
- A focus ring shows only for the keyboard

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
