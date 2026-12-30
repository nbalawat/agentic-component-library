# Run Controls

Every control a running agent needs, in one composer – stop it, resume from the word it stopped at, retry, steer it mid-answer or queue what's next, with Chat or Act

- Slug: `run-controls`
- Section: Agents
- Public reference: https://www.affectui.com/components/run-controls
- License of the reference: Pro public docs; source not used

## When to use

- Chat and agent products where answers take a while and people want to stop, redirect or line up the next ask
- Any streamed answer that should survive a stop or a dropped connection and carry on from where it was

## When not to use

- A long conversation history – this shows the current turn; pair it with your own message list
- Steering a multi-step plan – Agent Steering shows the plan and where a note lands in it

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `agent` | `{ id: string; name: string }` | `{ id: "agent", name: "Agent" }` | The agent – its id gives it its own pixel mark |
| `prompt` | `string` | – | What was asked; without it the run area shows a quiet start |
| `answer` | `string` | – | The answer so far – it streams in as you update it |
| `status` | `"idle" \ | "running" \ | "stopped" \ |
| `steers` | `{ at: number; text: string }[]` | – | Notes sent while it ran, drawn into the answer at the character they landed on |
| `queue` | `{ id: string; text: string }[]` | – | Messages waiting for the run to finish, above the composer |
| `mode / defaultMode / onModeChange` | `"chat" \ | "act"` | `"act"` |
| `permission / defaultPermission / onPermissionChange` | `"ask" \ | "edits" \ | "full"` |
| `context` | `number` | – | Share of the context window in use (0–1); orange from 80% |
| `took` | `number` | – | Seconds the run took, for “Done in 0:14” |
| `onSend / onSteer / onQueue` | `(text: string) => void` | – | Enter sends when idle; while running Enter steers and ⌥ Enter queues |
| `onUnqueue` | `(id: string) => void` | – | The × on a queued message |
| `onStop / onResume / onRetry / onDismiss` | `() => void` | – | The run's controls |
| `placeholder` | `string` | – | Text in the empty field |
| `className` | `string` | – | Extra class on the card |

## Keyboard

- Enter: Send – or, while the agent works, steer it now
- ⌥ / Enter: While the agent works: queue the message for after
- Shift / Enter: New line
- Esc: Stop the run (closes the permission menu first)
- ← / →: Switch between Chat and Act
- ↑ / ↓ / Home / End: Move through the permission menu

## Accessibility

- Status changes (Writing, Stopped, Done, queued count) are announced in a polite live region – the streamed words are not, so screen readers aren't flooded
- The field explains its keys through aria-describedby, and changes its label while the agent runs
- Mode is a radio group, permissions a menu of radio items with the current one checked; the permission button keeps its name (Permissions: Ask first) when only its icon shows
- Words are counted with Intl.Segmenter, so “Stopped at 28 words” is right for Japanese or Thai too
- The conversation scrolls on its own and is focusable, so it can be scrolled by keyboard

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
