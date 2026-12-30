# Agent Steering

Steer an agent while it works – queue a note for the next step and watch it glide into the plan when the agent picks it up, or interrupt right away

- Slug: `agent-steering`
- Section: Agents
- Public reference: https://www.affectui.com/components/agent-steering
- License of the reference: Pro public docs; source not used

## When to use

- An agent runs for a while and people notice something it should do differently – without stopping it
- Long runs where a correction is cheaper at the next step than a restart from scratch
- Showing which instruction changed which step, so the run stays easy to follow later

## When not to use

- Reviewing a plan before the run starts – use Agent Plan
- Many background runs at a glance – use Agent Inbox
- A single yes or no before the agent acts – use Approval Card

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | – | What the agent is working on, shown as the heading |
| `agent` | `string` | – | Name of the agent or model, shown under the title |
| `steps` | `SteerStep[]` | – | The plan: { id, title, status?, duration?, startedAt?, notes? }. status is "done", "active" or "pending" |
| `queue` | `SteerNote[]` | – | Notes waiting for the next step: { id, text }. Move one into a step's notes (same id, picked set) and it glides over |
| `status` | `"running" \ | "paused" \ | "done"` |
| `startedAt` | `number \ | Date` |  |
| `onQueue` | `(text: string) => void` | – | ↵ in the field: add the note to your queue |
| `onInterrupt` | `(text: string, queuedId?: string) => void` | – | ⌘↵ (Ctrl ↵) in the field, or "Now" on a queued note. Shows the shortcut hint and the Now buttons |
| `onRemove` | `(id: string) => void` | – | ✕ on a queued note |
| `onPause / onResume` | `() => void` | – | Shows Pause while running and Resume while paused |
| `draft / onDraftChange` | `string / (text: string) => void` | – | Controlled field text, e.g. to prefill a suggestion |
| `placeholder` | `string` | `"Steer the agent…"` | Text in the empty field |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- ↵: Queues the note for the next step
- ⌘ / ↵: Applies the note to the active step right away (Ctrl ↵ on Windows)
- Shift / ↵: New line in the note
- Esc: Clears the field
- Tab: Moves to Pause, the queued notes' Now and ✕ buttons and the send button

## Accessibility

- The plan is an ordered list labelled "Plan"; the active step has aria-current="step"
- Queuing, interrupting and every note the agent picks up are announced in a polite live region
- The field is labelled "Steer the agent" and described by the shortcut hint below it
- Icon buttons have labels: Pause, Resume, Remove “…”, Queue for the next step

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
