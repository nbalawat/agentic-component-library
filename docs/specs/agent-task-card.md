# Agent Task Card

A task your agents work on as a two-line card that unfolds into live subtasks on a branching line, showing what each agent is doing and every retry

- Slug: `agent-task-card`
- Section: Agents
- Public reference: https://www.affectui.com/components/agent-task-card
- License of the reference: Pro public docs; source not used

## When to use

- A task that one or more agents work on – a launch, a migration, a research job – shown as a small card in a list, a board or a side panel
- Watching agents work through a task live: one subtask after the other, with what the agent is doing right now
- When the details should stay out of the way until someone wants them: one click unfolds the subtasks, priority, runtime and the agents

## When not to use

- Every step an agent takes while it works – use Agent Activity Log or Agent Island
- Many tasks side by side in columns – use Agent Board or Task Board
- A checklist people tick off themselves – the subtasks here only show what the agents do

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | – | The task – the first line of the card, the same folded and open |
| `icon` | `ReactNode` | – | The task's glyph – a filled hexagon by default |
| `color` | `string` | – | The glyph's color, on a soft square of the same color – blue by default |
| `subtasks` | `TaskSubtask[]` | – | { id, label, done?, agent?, working?, progress?, activity?, retry?, retries? } – one dot on the line each; the bar and its % come from them |
| `agent` | `string` | – | The id of the agent on a subtask – its logo ends the row |
| `working` | `boolean` | – | The agent is on it right now – a spinner turns on its dot and the row shimmers; subtasks after it that haven't started are faint |
| `progress` | `number` | – | How far the working subtask is, 0–1 – the bar counts it in, so it grows while the agent works |
| `activity` | `ReactNode[]` | – | What the agent is doing while it works – short lines that take turns in the row; without them the label shimmers |
| `retry` | `string` | – | Why a try failed – a gray reload icon in the row, read out to screen readers and shown as its tooltip; the line forks into the next lane there |
| `retries` | `number` | – | How many times it was tried again – from 2 on, the number stands next to the reload icon, which turns once for each new try |
| `agents` | `TaskAgent[]` | – | { id, name, logo?, color? } – up to three logos stacked in the folded card, all of them as gray chips with their name when open; without a logo the agent's pixel mark in its color |
| `priority` | `"urgent" \ | "high" \ | "medium" \ |
| `runtime` | `number` | – | How long the agents have worked on it, in seconds – 36 min 47 s, in the folded card and as the Runtime row |
| `status` | `"todo" \ | "in-progress" \ | "in-review" \ |
| `menu` | `{ id, label, danger?, onSelect? }[]` | – | What the ⋯ button offers – it sits in the top corner, folded and open; without it there is no ⋯ button |
| `open / defaultOpen` | `boolean` | – | Shown open – controlled or uncontrolled |
| `onOpenChange` | `(open) => void` | – | The card was opened or folded – by a click, the title or Escape |
| `className` | `string` | – | An extra class on the root |

## Keyboard

- No keyboard table in the public docs.

## Accessibility

- The folded card is one button with aria-expanded; its name says the task, how far it is in %, the priority, the runtime (or status), the agents and "Show details"
- Open, the title is the button that folds it again; Escape inside the card folds it too, and focus stays on the toggle
- Subtasks are a plain list, not controls: no hover, no click; each reads out its state (done, in progress, not started), its agent and how often it was retried
- The changing activity lines are hidden from screen readers so they don't chatter; the progress is a labelled image
- ⋯ opens a real menu: arrows move, Enter picks, Escape closes and gives focus back to ⋯
- Colors only add to the words – priority is always written out; a focus ring shows only for the keyboard

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
