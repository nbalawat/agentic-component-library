# Agent Monitor

One agent at work, as a card – its current step with a clock and the bill so far, the finished steps with each tool's logo, and the exact command when it needs your OK

- Slug: `agent-monitor`
- Section: Agents
- Public reference: https://www.affectui.com/components/agent-monitor
- License of the reference: Pro public docs; source not used

## When to use

- A dashboard tile or side panel that keeps one agent in view while people do other work – its current step, the clock and the bill so far
- Agents that must ask before they touch something real – a deploy, a release, a refund: the card shows the exact command and takes Allow or Decline from the keyboard
- Runs where it matters which tool the time went to – the time strip and the logos answer that without opening a log

## When not to use

- You need every tool call with its input and output – use Trace Waterfall
- More than one agent works at once – use Agent Lanes or Agent Tree
- Only a single "thinking…" line is needed – a shimmering label is enough

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `state` | `"idle" \ | "running" \ | "waiting" \ |
| `agent` | `{ name: string; role?: string; mark?: ReactNode }` | `{ name: "Agent" }` | Who's working: a name, a role or model, and a 16px logo – without one, the name's first letter |
| `steps` | `AgentRunStep[]` | – | Every step, oldest first: { id, label, kind?, icon?, state: "queued" |
| `icon (step)` | `ReactNode` | – | The logo of the tool the step used – GitHub, Linear, Slack, Notion… – shown in its row and in the well |
| `tool / detail / output (step)` | `string` | – | Fill the step's info card: the tool's name, a sentence on what happened, and the command it ran or the place it touched – a click on the row or its bar opens it |
| `kind (step)` | `"read" \ | "search" \ | "edit" \ |
| `current` | `{ label: string; kind?; icon? }` | – | Overrides what the well says while running – by default it's the running step |
| `since / until` | `number` | – | When the run began and ended (ms) – the clock counts between them |
| `pausedFor` | `number` | `0` | Time spent paused (ms), left out of the clock so it picks up where it stopped |
| `cost` | `number` | – | USD spent so far – shimmers while the agent is busy |
| `ask` | `{ title: string; command?: string; icon?: ReactNode }` | – | While waiting: a short title, the exact command as code, and the logo of the tool it's about to use |
| `outcome` | `{ added?; removed?; files?; note? }` | – | Once finished: lines added and removed, files touched, or a short note – after "Finished in 19s" |
| `error` | `string` | – | Once failed: what went wrong, in a few words |
| `onAllow / onDecline` | `() => void` | – | Allow and Decline while waiting – Enter and Escape do the same while the card has the focus |
| `onPause / onResume / onCancel` | `() => void` | – | Steer a running or paused run – Pause or Resume and Cancel sit side by side as two small buttons; paused, the clock and the running bar stand still |
| `onRetry` | `() => void` | – | Try again after a failure |
| `onOpenLog` | `() => void` | – | Shows Log, to jump to the full trace |
| `defaultFolded` | `boolean` | `false` | Start folded, as the small bar |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Tab: Fold away, the step list when it scrolls, then the controls at the foot
- ↑ / ↓: On the focused step list: scroll through the finished steps
- Enter: Waiting, with the card focused: Allow
- Escape: Waiting, with the card focused: Decline – with an info card open, it closes the info card and puts the focus back on its row
- Enter / Space: On a step row: open or close its info card, the focus moving to its close button – on the folded bar: open the card, the focus landing on Fold away

## Accessibility

- The card is a labelled region naming the agent, its state and its current step; the folded bar is a button with the same name
- The time strip is one image whose label lists each step with its time; the rows are a list, and the logos are decoration
- Cost and time are labelled in words for screen readers
- Each row is a button with aria-expanded; the info card is a labelled dialog, and a press outside it closes it

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
