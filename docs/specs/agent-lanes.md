# Agent Lanes

Where every agent is right now – a live timeline with a lane per agent, tasks growing into “now”, hand-offs drawn between agents and approvals right on the block

- Slug: `agent-lanes`
- Section: Agents
- Public reference: https://www.affectui.com/components/agent-lanes
- License of the reference: Pro public docs; source not used

## When to use

- A team of agents works in parallel and people want to see at a glance who is doing what, and since when
- Multi-agent pipelines where work moves from one agent to the next (research → writing → review)
- A control room for agents: spot the one that waits for a decision, or failed, without opening each run

## When not to use

- A list of background tasks grouped by state – use Agent Inbox
- The steps of one single run – use Agent Plan or Agent Steering
- Scheduling future work on a calendar – the lanes show the last half hour, not the week ahead

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `agents` | `LaneAgent[]` | – | One lane each: { id, name, model?, avatar? }. A logo as avatar sits on a white tile; without one the initials show. Free agents get an Idle tag, waiting ones Needs you |
| `tasks` | `LaneTask[]` | – | { id, agentId, title, status: "done" |
| `span` | `number` | `30 minutes` | How much time the lanes show, in ms |
| `now` | `number` | – | A clock you control, e.g. a faster one for a demo. Without it the lanes follow real time, every second |
| `onApprove / onReject` | `(task: LaneTask) => void` | – | Approve or Reject on a waiting task. Without handlers the lanes change the status themselves |
| `onOpen` | `(task: LaneTask) => void` | – | Shows an Open link in the tooltip of a block that doesn't wait |
| `title` | `string` | `"Agents"` | Heading in the bar |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Tab: Moves from block to block, lane by lane
- Enter: Opens a block's tooltip (what got done), or the decision on a waiting one
- Esc: Closes the decision and returns to its block

## Accessibility

- Every lane is a list labelled with the agent's name; every block is a button that names the agent, task, state and time
- A waiting block controls its decision popover (aria-expanded), which is a labelled dialog with Approve focused
- How many tasks need someone is announced politely when it changes

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
