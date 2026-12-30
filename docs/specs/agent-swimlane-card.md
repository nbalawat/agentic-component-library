# Agent Swimlane Card

A task several agents pass between them as a two-line card that unfolds into live swimlanes, with every handoff drawn from lane to lane and back to the orchestrator

- Slug: `agent-swimlane-card`
- Section: Agents
- Public reference: https://www.affectui.com/components/agent-swimlane-card
- License of the reference: Pro public docs; source not used

## When to use

- A task that moves between agents – an orchestrator plans, hands over and gets the work back – shown as a small card in a list, a board or a side panel
- Showing who is on it right now, who works at the same time and what comes next
- When the details should stay out of the way until someone wants them: one click unfolds the lanes

## When not to use

- A list of subtasks without times – use Agent Task Card
- Every agent of a workspace over the last half hour, with approvals – use Agent Lanes
- A process with branches and approval steps – use Handoff Swimlanes

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | – | The task – the first line of the card, the same folded and open |
| `icon` | `ReactNode` | – | The task's glyph – a filled hexagon by default |
| `color` | `string` | – | The glyph's color, on a soft square of the same color – blue by default |
| `agents` | `LaneAgent[]` | – | { id, name, color? } – one lane each, top to bottom, the orchestrator first; the pixel mark comes from the id, the color from a palette unless you set it |
| `steps` | `LaneStep[]` | – | { id, agent, label, start, end?, icon?, from? } – one bar each, in seconds into the run; without an end it grows with the clock |
| `from` | `string \ | string[]` |  |
| `time` | `number` | `0` | How far into the run it is, in seconds – also the Runtime |
| `running` | `boolean` | `false` | The card counts on from time by itself |
| `progress` | `number` | – | 0–1 – without it the bar shows how much of the planned work is behind "now" |
| `span` | `number` | `18` | How many seconds the lanes show at full width – a narrower card shows less time, not smaller bars |
| `priority` | `"urgent" \ | "high" \ | "medium" \ |
| `menu` | `{ id, label, danger?, onSelect? }[]` | – | What the ⋯ button offers – without it there is no ⋯ button |
| `open / defaultOpen` | `boolean` | – | Shown open – controlled or uncontrolled |
| `onOpenChange` | `(open) => void` | – | The card was opened or folded – by a click, the title or Escape |
| `className` | `string` | – | An extra class on the root |

## Keyboard

- No keyboard table in the public docs.

## Accessibility

- The folded card is one button with aria-expanded; its name says the task, how far it is in %, who is on it with what, the runtime, the priority and "Show the lanes"
- Open, the title is the button that folds it again; Escape inside the card folds it too, and focus stays on the toggle
- The lanes are also there as a list for screen readers: agent, step, its state and who handed it over
- Each agent's mark is a button that can be focused, so its name comes up by keyboard as well as on hover
- ⋯ opens a real menu: arrows move, Enter picks, Escape closes and gives focus back to ⋯
- Colors only add to the words; a focus ring shows only for the keyboard

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
