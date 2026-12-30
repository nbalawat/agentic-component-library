# Agent Router

A router agent sorting incoming requests to the agents that handle them – a light runs to the chosen agent with a confidence, and unsure requests go to a person

- Slug: `agent-router`
- Section: Agents
- Public reference: https://www.affectui.com/components/agent-router
- License of the reference: Pro public docs; source not used

## When to use

- A support inbox, a help desk or any queue where an agent decides which agent – or person – takes each request
- Showing that routing happens and why: the confidence, every agent's score and the reason, one click away
- Live: requests come in, the router reads them and hands them on while you watch

## When not to use

- A lead splitting one task among sub-agents – use Agent Crew or Agent Tree
- One run, message by message – use Agent Sequence
- The requests themselves, to read and answer – use Agent Inbox
- A task passed on from agent to agent – use Agent Handoff

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `router` | `RouterAgent` | – | The router itself, in the middle – { id, name, model?, status?, activity? }; its bar shows how sure it is about the request it reads or last sent on |
| `agents` | `RouterAgent[]` | – | Who it sends requests to – { id, name, model?, status?, activity?, load?, queue?, human?, color?, logo? }. Agents get their pixel mark in a color of the palette, a person (human: true) the full square in ink and an orange glow when a request reaches them |
| `requests` | `RouterRequest[]` | – | Newest first – { id, title, from?, channel?, icon?, preview?, status, to?, confidence?, scores?, reason?, tags? } |
| `tags` | `(string \ | { label, color? })[]` |  |
| `status` | `"new" \ | "routing" \ | "routed" \ |
| `channel / icon` | `"email" \ | "chat" \ | "ticket" \ |
| `confidence / scores / reason` | `number / Record<string, number> / string` | – | How sure the router is (0–1), every agent's score and why – shown on the card and when it is open |
| `layout` | `"lanes" \ | "columns"` |  |
| `modelLogo` | `ReactNode` | – | Per agent and on the router – the model maker's logo, before the model's name (Claude, OpenAI, Gemini …) |
| `max` | `number` | – | How many requests show on the left in columns – 4 by default |
| `onReroute` | `(request, agentId) => void` | – | With it, an open request lists every agent as a button to send it there – update the request's to and the light runs to the new agent |
| `onSelect` | `(request) => void` | – | A request was opened |
| `title` | `string` | – | The header's name, with how many are routing, need you and are routed |
| `className` | `string` | – | Extra class on the root – set the color variables on it |

## Keyboard

- Tab: One stop for the whole map
- ← / → / ↑ / ↓: Walk the cards – the request on top, the router, each agent and its task queue
- Home / End: First or last card
- Enter / Space: On a request: opens why it went where it went. On an agent: keeps its requests clear and fades the rest
- Esc: Closes the open request, or clears the agent you look at

## Accessibility

- Every card reads what it is and where it stands – "Refund for order #4821, from maria@northwind.io: Routed, to Billing, 94% sure"
- The open request is a dialog; with onReroute its agents are buttons that say which one it went to
- A polite live region says where each request went
- The connectors and the light are decoration – everything they show is in the cards' labels
- Focus rings show for the keyboard only (:focus-visible), in light and dark

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
