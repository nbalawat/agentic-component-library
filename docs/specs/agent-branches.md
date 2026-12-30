# Agent Branches

One agent run that forks into sub-agents and joins back, drawn like a git graph – lanes curve out in their own colour, work runs in parallel, the lead waits at the join

- Slug: `agent-branches`
- Section: Agents
- Public reference: https://www.affectui.com/components/agent-branches
- License of the reference: Pro public docs; source not used

## When to use

- Showing an agent that splits its work across sub-agents, runs them in parallel and waits for them to come back
- Making the cost of waiting visible: the lead's dashed line until the slowest sub-agent is back
- Showing why sub-agents keep the lead's context small – they read the bulk and hand back short summaries

## When not to use

- A fixed set of agents working side by side, each on its own lane – use Agent Lanes
- A task passed from one agent to the next like a baton – use Handoff Relay
- Where the time and money of one run go, call by call – use Trace Waterfall

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | – | The run's name, in the bar |
| `agents` | `BranchAgent[]` | – | { id, name, parent?, start?, end?, tone?, base?, summary? } – the one without a parent is the lead |
| `tasks` | `BranchTask[]` | – | { id, agent, label, start, end, failed?, tool?, tokens? } – seconds into the run |
| `duration` | `number` | – | The run's length in seconds – the end of the last task when left out |
| `window` | `number` | – | How many seconds the card shows – three quarters of the run by default |
| `startAt` | `number` | – | Where it opens – halfway into the first fork by default, so the lanes are full from the start |
| `contextLimit` | `number` | – | Every agent's context window in tokens – 200k by default |
| `speed` | `number` | – | How much faster than real time it plays – 4 by default |
| `onTime` | `(seconds: number) => void` | – | Where the run is, as the clock moves – to follow along elsewhere on the page, like a list of its steps |
| `autoPlay` | `boolean` | – | Plays the run again and again, the window sliding with it – on by default; reduced motion keeps it still |
| `className` | `string` | – | An extra class on the root |

## Keyboard

- No keyboard table in the public docs.

## Accessibility

- Every agent's name is a button – focusing it lights its branch like pointing at it, and its label says whether it's working or done
- Tab goes Pause, the lead, then the sub-agents of the run playing now; those of the run sliding out are left out
- Each context bar is labelled with its tokens and its window, and says when it's over
- When all of a fork's sub-agents are back, and when a run is done, it's announced
- A focus ring shows only for the keyboard

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
