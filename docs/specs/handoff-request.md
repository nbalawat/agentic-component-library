# Handoff Request

A conversation your agents handed to a person – who is waiting and for how long, the agents that tried, and one button to take it over and hand it back

- Slug: `handoff-request`
- Section: Agents
- Public reference: https://www.affectui.com/components/handoff-request
- License of the reference: Pro public docs; source not used

## When to use

- A support inbox or agent console where agents hand conversations to people when they get stuck – one card per person waiting
- Showing who is waiting and for how long, so the longest wait gets picked up first
- When a person should be able to take a conversation over in one click and give it back to the agents when they are done

## When not to use

- The full conversation with its messages – use a chat or AI Chat component and show this card above it
- An agent asking you to approve a single action – use Approval Gates or Confidence Gate
- Handoffs between agents themselves – use Agent Handoff or Handoff Relay

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `customer` | `string` | – | The person waiting – the card's heading |
| `topic` | `string` | – | What it is about – the blue tag, "Support" by default |
| `icon` | `ReactNode` | – | The tag's glyph – a chat bubble by default |
| `ticket` | `string \ | number` |  |
| `channel` | `string` | – | Where the conversation happens – "Live chat" by default |
| `channelIcon` | `ReactNode` | – | A small logo before the channel, e.g. Gmail's – a gray chat bubble by default |
| `waitingSince` | `number \ | Date` |  |
| `agents` | `HandoffAgent[]` | – | { id, name, logo?, color? } – the agents that tried; up to four circles, then +N; without a logo an agent's pixel mark |
| `taken / defaultTaken` | `boolean` | – | Taken over – controlled or uncontrolled |
| `onTakeOver` | `() => void \ | Promise` |  |
| `onHandBack` | `() => void \ | Promise` |  |
| `className` | `string` | – | An extra class on the root |

## Keyboard

- No keyboard table in the public docs.

## Accessibility

- The card is a group named by the person waiting; the button's name says what it does – "Take over the live chat with Tyler Brooks", "Hand Tyler Brooks back to the agents" – and it is busy while joining or leaving
- The ticking clock is hidden from screen readers; they read "Waiting for 3 minutes" or "With you for 1 minute" instead, which changes once a minute
- The agents read out as "Tried by Claude, ChatGPT, Gemini and Triage"; taking over or handing back – and when either fails – is announced in a polite live region
- The ticket reads "Ticket #2846"; the logos' tooltips are for the mouse only, their names are already in the text
- A focus ring shows only for the keyboard

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
