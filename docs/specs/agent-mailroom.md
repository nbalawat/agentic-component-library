# Agent Mailroom

Incoming mail, chats and tickets sort themselves – a dispatcher agent reads each one and sends it down a line to the team on your board that takes it, or to you when unsure

- Slug: `agent-mailroom`
- Section: Agents
- Public reference: https://www.affectui.com/components/agent-mailroom
- License of the reference: Pro public docs; source not used

## When to use

- An agent sorts incoming mail, chats and tickets to the teams and agents that take them, and you want to show where each one went
- Showing your teams as a board, with every sorted request on top of its column and the agent that took it
- Letting people open any request to read the message, who sent it, where it went and why

## When not to use

- One agent's own inbox of tasks to approve or answer – use Agent Inbox
- Work passed from one agent to the next by hand – use Agent Handoff
- A request moving through fixed steps until a decision – use Decision Pipeline

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `mail` | `MailroomMail[]` | – | { id, from, subject, source?: { label, icon? }, at?, state?, to?, why?, body? } – every request, oldest first; state new sits in the inbox, reading is with the dispatcher, routing runs along the line to `to`, routed has landed; to is an agent id or "you"; body shows when the request is opened |
| `teams` | `MailroomTeam[]` | – | { id, name, color?, agents: { id, name }[], count? } – the columns of the board; count is how many requests the team had before the ones passed in |
| `dispatcher` | `{ id: string; name: string; role?: string }` | `{ id: "dispatcher", name: "Dispatcher", role: "Sorts every request" }` | The agent that reads and sorts – its pixel mark comes from the id |
| `limit` | `number` | `3` | How many requests the inbox shows – the rest are counted |
| `title` | `string` | `"Agent mailroom"` | Read to screen readers – the component shows no title row, put it under your own heading |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Tab: Moves through the requests in the inbox, the dispatcher, the You card and the columns
- Enter / Space: Opens the request in a window
- Esc: Closes the window and puts focus back on the request

## Accessibility

- A labelled group; every request is a button that opens a dialog with its message, sender, status, team and agent
- What the dispatcher is doing – reading, sending to an agent or asking you – is announced politely when it changes
- The window is a modal dialog labelled by the subject: focus moves into it, Tab stays inside, Esc and a click on the dimmed frame close it
- Lines, ports and the light running along them are decoration and hidden from screen readers

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
