# Agent Board

Every agent you run, the projects they work on and what comes out of it on one board – a line for who worked where, and sign-offs waiting for you in red

- Slug: `agent-board`
- Section: Agents
- Public reference: https://www.affectui.com/components/agent-board
- License of the reference: Pro public docs; source not used

## When to use

- Showing every agent you run – Claude Code, Codex, your own bots – and which projects each of them is working on right now
- A live overview for a team with many agents: who touched which repo, inbox or board, and what came out of it
- Making sign-offs hard to miss: a project that waits for you turns red with a Review button

## When not to use

- Who started whom inside one run – use Agent Tree
- A list of background tasks to approve, retry or open one by one – use Agent Inbox
- One run that forks into sub-agents and joins back over time – use Agent Branches

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `agents` | `BoardAgent[]` | – | { id, name, logo?, tone?, status? } – the top row; without a logo an agent gets its pixel mark, tone colours its lines and sparks |
| `projects` | `BoardProject[]` | – | { id, name, source?, needs? } – the middle row; needs { agent?, text } turns it red with Needs you and Review |
| `outputs` | `BoardOutput[]` | – | { id, name, icon? } – the bottom row, what the work turns into; left out, the board has two rows |
| `leads` | `BoardLead[]` | – | { id, name, logo?, tone?, agents } – an optional row above the agents: who hands them work; a spark then starts at the lead |
| `destinations` | `BoardDestination[]` | – | { id, name, icon?, from } – an optional row below the outputs: where they end up; a spark then runs on into it |
| `updates` | `BoardUpdate[]` | – | { id, agent, project, text, output?, ref? } – oldest first; they draw the lines, fill the counts and the activity bars |
| `onReview` | `(project) => void` | – | A click on Review on a project that waits for you |
| `onOpen` | `({ kind, id }) => void` | – | A click or Enter on a card – kind is agent, project or output; set, the cards become buttons, e.g. to open a window with its details |
| `highlight` | `string \ | null` |  |
| `onHighlight` | `(id \ | null) => void` |  |
| `title` | `string` | – | A name for screen readers – "Agent board" by default |
| `className` | `string` | – | An extra class on the root |

## Keyboard

- No keyboard table in the public docs.

## Accessibility

- The rows are lists named Agents, Projects and Outputs; every card is reachable with Tab
- Each card is named with what matters – "Claude Code: working, 4 updates", "billing-api, needs you: Sign off the Stripe v2 migration", "Pull requests: 3, latest #603"
- Review is a real button inside its project; with onOpen every card is a button too, opened with Enter or Space
- Each new update is announced – "Codex: Opened PR #604 in Design system"
- The lines, sparks and activity bars are decoration and hidden from screen readers
- A focus ring shows only for the keyboard

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
