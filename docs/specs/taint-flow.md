# Taint Flow

How a prompt injection spreads through an agent run – a sequence diagram where everything touched by untrusted content turns red until a guardrail stops it

- Slug: `taint-flow`
- Section: Agents
- Public reference: https://www.affectui.com/components/taint-flow
- License of the reference: Pro public docs; source not used

## When to use

- Showing how an agent run handled untrusted content – web pages, emails, files – and where a prompt injection got to
- Security reviews and incident write-ups of agent runs: which step brought the taint in, what it touched and what stopped it
- Explaining guardrails in a product – that a tool call was blocked, and why

## When not to use

- An ordinary run without a trust question – use Agent Sequence
- Timings and how long each call took – use Trace Waterfall
- One action waiting for a person to allow it – use Approval Card

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `participants` | `TaintParticipant[]` | – | { id, name, kind?: "person" |
| `messages` | `TaintMessage[]` | – | { id, from, to, label, kind?: "call" |
| `running` | `boolean` | `true` | false once the run is over – open bars stop shimmering |
| `guard` | `string` | `"Guardrail"` | The guardrail's name in a blocked message's card, in front of why it was stopped |
| `title` | `string` | `"Taint flow"` | Shown on top |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Tab: Moves through the messages in order
- Enter / Space: Opens a message's card – again closes it
- Escape: Closes the card and puts the focus back on its message

## Accessibility

- A labelled region; participants and messages are lists, every message a button read with its step, who to whom, what, and whether it is tainted or blocked
- Where the taint started is in a polite status on top; a tainted agent's chip says so to screen readers
- Red is never alone: tainted tags carry a dot, blocked ones are struck through and end at a shield, and the card says Tainted, Blocked or Clean in words
- The card is a labelled dialog in the top layer, so no scroller cuts it

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
