# Agent Sequence

One agent run as a sequence diagram – a lifeline for you, every agent and every tool, with calls solid, replies dashed and parallel or retried messages in frames

- Slug: `agent-sequence`
- Section: Agents
- Public reference: https://www.affectui.com/components/agent-sequence
- License of the reference: Pro public docs; source not used

## When to use

- Showing who talked to whom in one agent run – you, the agents and the tools they called, message by message
- Debugging a multi-agent run: which call waited on which reply, what ran in parallel, where a retry happened and what failed
- A live view of a run as it happens – every new message draws itself in

## When not to use

- How long each step took on a time axis – use Trace Waterfall
- Many agents over a long stretch of time, lane by lane – use Agent Lanes
- The structure of a crew rather than its messages – use Agent Crew or Agent Tree

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `participants` | `SeqParticipant[]` | – | A column each, left to right, with a dashed lifeline – a chip on top opens its card |
| `SeqParticipant.kind` | `"person" \ | "agent" \ | "tool"` |
| `SeqParticipant.logo / color` | `ReactNode / string` | – | A logo instead of the pixel mark; the agent's color – by default the first agent is blue and the others take the palette in order |
| `SeqParticipant.model / description` | `string / string` | – | In its card: the model as a tag, and a line on what it does |
| `messages` | `SeqMessage[]` | – | In order, top to bottom – each new id draws itself across with a light at its tip and lands with a small ripple |
| `SeqMessage.kind / replyTo` | `"call" \ | "reply" / string` | `"call"` |
| `SeqMessage.status` | `"failed" \ | "waiting"` |  |
| `SeqMessage.at` | `number` | – | When it was sent, ms since the run started – shown in the gutter on the left, and used for the timing in the cards |
| `SeqMessage.frame` | `string` | – | Messages next to each other with the same frame sit in one white box with it as a tag – "par", "retry", "loop ×3" |
| `SeqMessage.detail` | `string` | – | In its card: what exactly went along – the arguments of a call, a result, an error |
| `title` | `string` | – | The header's name, with how many work or failed, how many messages and the run's time |
| `running` | `boolean` | `true` | false once the run is over – open bars stop shimmering and marks stop twinkling |
| `times` | `boolean` | – | The time gutter – by default there while no message has come in yet and whenever one has a time, so the first one doesn't push the diagram over; false hides it |
| `onSelect` | `(message \ | null) => void` |  |
| `formatTime` | `(ms) => string` | `m:ss` | Formats the gutter and the cards' times |
| `className` | `string` | – | Extra class on the root – set the color variables on it |

## Keyboard

- Tab: Moves through the participants, then into the messages – one stop for all of them
- ↑ / ↓: Walks the messages
- Home / End: The first, the last message
- Enter / Space: Opens or closes a message's card – a participant's opens with Enter or Space on its chip
- Esc: Closes the card – focus goes back to what opened it

## Accessibility

- The messages are an ordered list; each is named with sender, receiver, text, status and time – "Researcher to GitHub: search_code(\"emptyCart\"), 0:05" – and says it opens a dialog
- Participants are buttons; their cards and the messages' cards are dialogs named after them, with a close button reachable by Tab
- A polite live region reads each new message
- Colors never carry meaning alone: replies are dashed, failures say "Failed" and carry a cross, frames say what they are
- Focus rings show for the keyboard only, in light and dark – outside on the chips, inside on the message rows

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
