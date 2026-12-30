# Handoff Relay

One task passed from agent to agent like a baton, played back live – every agent a tile with its pixel mark that fills in as the baton travels, and a log of the run

- Slug: `handoff-relay`
- Section: Agents
- Public reference: https://www.affectui.com/components/handoff-relay
- License of the reference: Pro public docs; source not used

## When to use

- One task travels through a chain of agents – triage, research, writing, review – and people should see who has it right now
- Replaying a finished multi-agent run step by step, with pause and replay, in a run view or a demo
- A live view of a running pipeline, driven by your own clock

## When not to use

- What went along at each handoff and what got lost – use Agent Handoff
- Who does what across lanes, with approvals and tools – use Handoff Swimlanes
- Agents working side by side at the same time – use Agent Lanes

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `agents` | `RelayAgent[]` | – | { id, name, role?, model?, doing?, color? } – in the order the baton travels |
| `events` | `RelayEvent[]` | – | { at, agent, text, to?, end?, note?, logo?, cost? } – everything that happened, in ms from the start |
| `logo (event)` | `ReactNode` | – | Per step – the logo of the tool it used, on a small white tile; without it the line shows its agent's mark |
| `cost` | `number` | – | Per event – what that step cost; added up into the run's cost on the top right, next to its time |
| `formatCost` | `(amount: number) => string` | `dollars` | Formats the run's cost |
| `logoFill` | `boolean` | – | Per step – the logo is a square of its own (e.g. Intercom's blue tile) and fills the tile edge to edge |
| `to` | `string` | – | Per event – makes it a handoff from agent to this agent: the line fills on to that agent and its mark starts to twinkle |
| `end` | `"approved" \ | "failed"` |  |
| `doing` | `string` | – | Per agent – what the footer says while it holds the baton (defaults to its latest step) |
| `color` | `string` | – | Per agent – any CSS color; defaults to blue, purple, orange, green … in order (one agent alone is blue) |
| `task` | `string` | – | What the run is about – muted, under the title |
| `time` | `number` | – | Drives it from your own run (ms) – no own clock, no controls |
| `autoPlay` | `boolean` | `true` | Starts playing on mount |
| `speed` | `number` | `1` | Playback speed |
| `onHandoff` | `(from, to) => void` | – | A handoff happened while it played |
| `onFinish` | `() => void` | – | The run reached its end while it played |
| `title` | `string` | `"Handoff Relay"` | Heading on the frame |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Tab: Moves to the agents (one stop), the log, Restart and Pause / Resume / Replay
- ArrowLeft / ArrowRight: Walks the agents; Home and End jump to the first and the last
- Enter / Space: On an agent: opens its card, with the focus on Close; Jump to goes to the moment it got the baton
- Esc: Closes the card and goes back to its agent

## Accessibility

- An agent's card is a dialog in the top layer, so no edge cuts it; the agent says whether its card is open (aria-expanded)
- Each agent is a button that says its name, role and state; the agents are one tab stop
- The log is a list that can be scrolled with the keyboard; the arrow between two names is read as "to"
- Who has the task, and the result at the end, are announced politely

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
