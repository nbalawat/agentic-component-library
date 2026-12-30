# Agent Inbox

All your background agent tasks in one calm list – live status tags, filter tabs, and rows that unfold to the last steps with Approve, Reject, Retry or Open

- Slug: `agent-inbox`
- Section: Agents
- Public reference: https://www.affectui.com/components/agent-inbox
- License of the reference: Pro public docs; source not used

## When to use

- Agent products where several tasks run in the background and people come back to see what finished, what failed and what waits for them
- A home screen or dashboard that collects approvals from many runs in one calm board, instead of one modal per agent
- Job queues in general – imports, syncs, evaluations – where each job has a short description, a short history and one next step

## When not to use

- One single approval in the flow of a chat – use Approval Card
- The plan of one run, step by step – use Agent Plan; for a single tool call use Tool Call Card
- Hundreds of jobs – the board is for a few dozen at most; page or search a bigger queue in a table

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `tasks` | `AgentTask[]` | – | { id, title, description?, agent, status, startedAt?, elapsed?, tools?, sources?, steps? } – status is "running", "waiting", "done" or "failed"; steps are { label, time? }, oldest first |
| `onApprove` | `(task: AgentTask) => void` | – | Approve on a waiting task. Without it the task turns running inside the board |
| `onReject` | `(task: AgentTask) => void` | – | Reject on a waiting task. Without it the task turns failed |
| `onRetry` | `(task: AgentTask) => void` | – | Retry on a failed task. Without it the task runs again and its clock starts over |
| `onOpen` | `(task: AgentTask) => void` | – | Shows an Open button on running and done tasks |
| `title` | `string` | `"Agent inbox"` | Heading on the left of the bar, after "Agents /" |
| `action` | `{ label: string; onClick: () => void }` | – | A button in the bar next to the layout switch, e.g. New task |
| `view` | `"board" \ | "list"` |  |
| `defaultView` | `"board" \ | "list"` | `"board"` |
| `onViewChange` | `(view: AgentInboxView) => void` | – | Called when Board or List is picked |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Tab: Through the layout switch, the cards and the buttons inside an open card
- Enter / Space: Opens or closes a card, presses Approve, Reject, Retry or Open
- Esc: Closes the open card and puts focus back on it

## Accessibility

- Each column is a labeled section; each card is a button with aria-expanded, and a closed card's details are inert
- Board / List is a radio group
- A polite live region says how many tasks need you and how many run

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
