# Handoff Swimlanes

Who does what in an agent run, and where work changes hands – a lane per person, agent and tool, handoffs as arrows, approvals as diamonds you can approve in place

- Slug: `handoff-swimlanes`
- Section: Agents
- Public reference: https://www.affectui.com/components/handoff-swimlanes
- License of the reference: Pro public docs; source not used

## When to use

- Showing who does what in a multi-agent run – and where the work changes hands between agents, tools and people
- Runs with an approval in the middle, where someone has to see what's waiting for them and approve it in place
- Explaining a fixed process – release, onboarding, review – as a diagram people already know from BPMN

## When not to use

- Every message and tool call of one run in order – use Agent Sequence
- Agents spawning sub-agents as a tree – use Agent Tree
- How long each step took on a time axis – use Trace Waterfall

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `lanes` | `SwimLane[]` | – | One row per participant, top to bottom – { id, name, kind?, role?, logo?, color?, description? } |
| `kind` | `"person" \ | "agent" \ | "tool"` |
| `tasks` | `SwimTask[]` | – | Everything that happens – { id, lane, title, status?, kind?, after?, duration?, detail? }, placed in the lane named by lane |
| `status` | `"queued" \ | "active" \ | "waiting" \ |
| `kind (task)` | `"task" \ | "gate" \ | "start" \ |
| `after` | `string[]` | – | The tasks that hand over to this one – by default the one before it in the list; [] starts a new branch |
| `title` | `string` | – | The heading – "Handoffs" by default – and the section's accessible name |
| `onSelect` | `(task \ | null) => void` |  |
| `onApprove / onReject` | `(task) => void` | – | Show Approve and Reject in the card of a gate that's waiting |
| `laneHeight` | `number` | `60` | Height of a lane in px, 48 at least – lower it when the diagram shares the page with a list or more |
| `fitHeight` | `number` | – | Room in px the diagram may fill in height – when the width alone would scale it down, it grows back into this room (up to its own size) and scrolls sideways instead, the lane names staying put |
| `className` | `string` | – | Extra class on the root – set the color variables on it |

## Keyboard

- No keyboard table in the public docs.

## Accessibility

- Every lane, box, diamond and circle is a button with aria-expanded – Enter or Space opens its card
- A box reads as its title, its lane and its status – "Fix invoice rounding – Coder, Running"
- Tab goes through the lane names, then the boxes column by column, top to bottom
- A card opened with the keyboard takes focus – on a waiting approval straight to Approve
- Esc closes a card from anywhere and puts focus back on what opened it; so do Approve and Reject
- The run's state – Running, Waiting for you, Done, Failed – is announced as it changes
- The lines, dots and lights are decoration and hidden from screen readers – each card says where the work came from and goes to
- A focus ring shows only for the keyboard
- The classic style has a rounder card with a hairline border, rounder boxes, pill tags and buttons and firmer type – the same behavior as the clean one

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
