# Decision Loop

How an AI decision becomes an action – the event, the model's typed choice and score, plain-code rules that tick or cross, then the action or a person, and back to learn

- Slug: `decision-loop`
- Section: Agents
- Public reference: https://www.affectui.com/components/decision-loop
- License of the reference: Pro public docs; source not used

## When to use

- Showing how an AI decision turns into an action – the event, the model's typed choice and score, the rules in between, where it goes
- Products where a model decides and plain code guards it – refunds, routing, approvals, triage – and people want to see that guard
- Explaining human in the loop: what runs on its own, what a person sees first, and how the threshold moves that line

## When not to use

- Sending requests to the agents that handle them, with a light to each – use Agent Router
- Deciding by a fixed rule table with no model in it – use Decision Table
- A person approving or rejecting what an agent wants to do – use Approval Gates

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `events` | `LoopEvent[]` | – | { id, title, text?, source?, fields?, decision: { choice, scores }, outcome? } – taken one after another |
| `actions` | `LoopAction[]` | – | { id, label, via?, logo?, count? } – where a decision goes when every rule holds; decision.choice names one |
| `rules` | `LoopRule[]` | – | { id, code, why?, test } – after the threshold, checked in order; the first that fails sends the event to a person |
| `model` | `{ id, name, subtitle?, details? }` | – | The model card – its pixel mark comes from id; details ({ label, value, icon? }) fill its info card |
| `review` | `{ label, via?, count? }` | – | Who looks when a rule fails – "Human review" by default |
| `threshold / defaultThreshold` | `number` | – | How sure the model must be to act alone, 0.5–0.95 – 0.85 by default |
| `onThresholdChange` | `(t) => void` | – | The threshold moved by the arrows |
| `autoPlay` | `boolean` | – | Takes the next event by itself – on by default; reduced motion keeps it still |
| `onRoute` | `(event, to) => void` | – | A decision reached an action – its id, or "review" |
| `className` | `string` | – | An extra class on the root |

## Keyboard

- No keyboard table in the public docs.

## Accessibility

- Each event is announced once it has gone somewhere – "Charged twice for my plan: Refund at 0.94 → Refund"
- Every rule says whether it holds, fails or wasn't checked; the threshold's arrows are buttons named Lower and Raise and keep the focus at either end
- The model and each action open an info card with Enter; Esc or a click outside closes it
- Pause stops the loop; paused, Previous and Next step through the events, each shown decided
- A focus ring shows only for the keyboard

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
