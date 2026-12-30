# Context Relay

An agent working through its task queue until its context window runs full, then handing the rest to a fresh instance with a short handoff note

- Slug: `context-relay`
- Section: Agents
- Public reference: https://www.affectui.com/components/context-relay
- License of the reference: Pro public docs; source not used

## When to use

- A long agent job that outgrows one context window and goes on in a fresh instance
- Showing when and why an agent starts over: its context bar fills, it writes a handoff note and passes the open tasks on
- Live: tasks get done, the context fills, and the handoff happens while you watch

## When not to use

- Squeezing the context of one run – use Context Compaction
- One context window and what fills it – use Context Window
- A task passed between different agents – use Agent Handoff
- Requests sorted to the agent that fits – use Agent Router

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `instances` | `RelayInstance[]` | – | The instances, one lane each, left to right – { id, name, model?, modelLogo?, status?, activity?, used, limit, color? } |
| `status` | `"working" \ | "handing-off" \ | "retired" \ |
| `used / limit` | `number / number` | – | Per instance – tokens in its context window and the window's size; the bar turns orange from warnAt and red from 95% |
| `tasks` | `RelayTask[]` | – | { id, title, source?, kind?, icon?, tokens?, tags?, owner, status } – each sits in its owner's task queue; change owner and it slides across |
| `kind / icon` | `"web" \ | "file" \ | "reviews" \ |
| `tags` | `(string \ | { label, color? })[]` |  |
| `handoffs` | `RelayHandoff[]` | – | { from, to, summary, tokens? } – the note lands on top of the new instance's queue, in one line |
| `slots` | `number` | – | How many lanes to keep room for – empty ones show a gray slot for the next instance |
| `warnAt` | `number` | – | Where the context bar turns orange, 0–1 – 0.8 by default, marked on the bar |
| `title` | `string` | – | The component's name for screen readers |
| `className` | `string` | – | Extra class on the root – set the color variables on it |

## Keyboard

- No keyboard table in the public docs.

## Accessibility

- Every instance card reads its name, model, status and context – "Researcher #1, Claude Sonnet: Retired, context 174k of 200k"
- Each task queue is a list, named after its instance
- A polite live region says when one instance hands off to the next
- The line, the light and the sliding tasks are decoration – everything they show is in the cards
- Nothing in it takes focus, so it adds no stops to the keyboard

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
