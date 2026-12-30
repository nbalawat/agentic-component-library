# Agent State Machine

One agent as a state diagram – every state a card, every transition a line with a count of how often the run took it, retries as loops and the current state glowing

- Slug: `agent-state-machine`
- Section: Agents
- Public reference: https://www.affectui.com/components/agent-state-machine
- License of the reference: Pro public docs; source not used

## When to use

- Showing what an agent is doing right now – and every state it can be in – as a diagram people know from UML
- Seeing how a run went: which paths it took, how often it looped back, where it spent its time
- Runs that pause for a person, where someone approves right where the agent waits

## When not to use

- Every message and tool call in order – use Agent Sequence
- Several agents handing work to each other – use Handoff Swimlanes
- How long each step took on a time axis – use Trace Waterfall

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `states` | `MachineState[]` | – | Every state – { id, label, kind?, description?, color?, tools?, time?, visits?, col?, row? }; the first one is where the run starts |
| `kind` | `"normal" \ | "waiting" \ | "error" \ |
| `tools` | `{ name, logo? }[]` | – | The tools the agent uses in that state – small overlapping tiles with their logos on the card, by name in its card |
| `color` | `string` | – | The color of the state's icon |
| `time / visits` | `number` | – | Time spent in the state so far (ms) and how often the run entered it – shown on the card |
| `transitions` | `MachineTransition[]` | – | { from, to, label, count?, detail?, id? } – forward lines go right, back to an earlier state over the top or underneath, a retry in the same state is a loop |
| `current` | `string` | – | The state the agent is in now – it glows; when it changes along a transition, a light runs along it |
| `agent` | `{ id?, name, model?, logo? }` | – | The header – the agent's pixel mark, its name, and the model with its maker's logo |
| `onApprove / onReject` | `(state) => void` | – | Show Approve and Reject in the card of a waiting state the agent is in – the card closes after either |
| `onSelect` | `({ state } \ | { transition } \ | null) => void` |
| `formatTime` | `(ms) => string` | – | Formats the time in a state – 12s, 2m 05s by default |
| `title / className` | `string` | – | The heading instead of the agent's name, and an extra class on the root |

## Keyboard

- No keyboard table in the public docs.

## Accessibility

- Every state and every count is a button with aria-expanded – Enter or Space opens its card
- A state reads as its name, whether it's the current one, how often it was entered and how long the agent spent there
- A count reads as its trigger, from where to where and how often – "needs data: Planning to Calling tool, 2 times"
- Where the agent is now is announced as it changes; the header never repeats the same words
- A card opened with the keyboard takes focus – on a waiting state straight to Approve; Esc closes it from anywhere and focus goes back
- The lines, dots and the light are decoration and hidden from screen readers – each card lists where its state leads
- A focus ring shows only for the keyboard
- The classic style has a rounder card with a hairline border, rounder states, pill tags and buttons and firmer type – the same behavior as the clean one

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
