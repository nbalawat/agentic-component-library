# Prompt History

A chat's prompts on a rail like git – edit any of them and a new version branches out right there, while the one you left fades back but stays

- Slug: `prompt-history`
- Section: Agents
- Public reference: https://www.affectui.com/components/prompt-history
- License of the reference: Pro public docs; source not used

## When to use

- Chats where people rework their prompts – edit one and the agent answers again from there, without losing the old answer
- Showing every version of a conversation at once: the way to the answer you're on in blue, the versions you left faded beside it
- Agents that write or change files – each answer carries a tag with the files it touched and what it cost

## When not to use

- An agent's own run, step by step – use Agent Checkpoints
- Saved prompts to reuse – use Prompt Library
- The conversation itself, message by message – use a chat thread

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `turns` | `PromptTurn[]` | – | { id, prompt, parent?, status?, files?, cost? } in the order they were asked – pass them again whenever one is added or changes |
| `parent` | `string` | – | Per turn, the one it follows – a turn whose parent already has a later one is an edit and starts a new version on its own lane |
| `status` | `"writing" \ | "done" \ | "failed" \ |
| `files` | `string[]` | – | Per turn, the files its answer wrote or changed – a name ending in "/" is a folder; the first one names the tag, the rest count as +N |
| `head` | `string` | `the last turn` | Id of the turn you're on – the way to it is blue, every version off it fades back |
| `onEdit` | `(turn: PromptTurn, prompt: string) => void` | – | A prompt was edited – add a new turn with the same parent and the new text. Without it, the prompts have no Edit |
| `onOpen` | `(turn: PromptTurn) => void` | – | A version left behind was opened – move head to its last turn. Without it, those prompts have no Open |
| `draft` | `{ id: string; text: string } \ | null` |  |
| `agent` | `{ id: string; name: string }` | `{ id: "assistant", name: "Assistant" }` | The agent that answers – every answer gets its own pixel mark from its id and the turn's |
| `chat` | `string` | – | What the chat is about, next to the title |
| `fileIcon` | `(name: string) => ReactNode` | – | A logo of your own for a file – return nothing to keep the built-in one |
| `formatCost` | `(amount: number) => string` | `dollars, e.g. "$0.04"` | Formats each turn's cost and the total in the bar on top |
| `title` | `string` | `"Prompt history"` | Heading of the bar |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- ↑ / ↓: Moves between the prompts
- Home / End: Jumps to the first or the last prompt
- Enter / Space: Edits the focused prompt in place – or opens a version you left
- Enter: In the edit box: sends the prompt as a new version
- Esc: Closes the edit box and returns to the prompt

## Accessibility

- The prompts are an ordered list with one tab stop; the arrow keys move between them
- Every prompt is a button that says its text, its version, its status, its files and whether it's a version you left
- The edit box is labelled and Send is disabled until the text changes; Esc returns focus to the prompt, and after sending it moves to the new version
- The count in the bar on top is announced politely when it changes
- Status is never color alone: failed has a badge, stopped says so, versions carry v2, v3

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
