# Context Map

What fills an agent's context window, as a living treemap – system prompt, tools, memory, files and chat as tiles that glide as it grows, and compaction squeezing old turns

- Slug: `context-map`
- Section: Agents
- Public reference: https://www.affectui.com/components/context-map
- License of the reference: Pro public docs; source not used

## When to use

- Showing what fills an agent's context window – and why it's running out
- Debugging long sessions: which files, turns or tool results take the room
- Making compaction visible – old turns squeezing into a summary

## When not to use

- Just a fill level – use Context Window or Usage Meter
- Where the time and money of a run go – use Trace Waterfall
- What the agent remembers across sessions – use Memory Panel

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `blocks` | `ContextBlock[]` | – | { id, label, kind, tokens, detail?, icon?, items? } – every part of the context, in the order the tiles should sit; items (label + icon) are listed on hover |
| `kind` | `"system" \ | "tools" \ | "memory" \ |
| `limit` | `number` | – | The context window's size in tokens – what's left shows as dashed free space |
| `model / modelIcon` | `string / ReactNode` | – | The model and its maker's logo, next to the title – the window's size follows as a small tag |
| `agents / agent / onAgentChange` | `ContextAgent[] / string / (id) => void` | – | Agents to switch between – the tray shows the current one as a menu, its limit replaces limit |
| `compaction` | `ContextCompaction \ | null` |  |
| `view / onViewChange` | `"before" \ | "after" / (view) => void` |  |
| `status` | `string` | – | A short status on the tray – e.g. "Compacting" |
| `onSelect` | `(block \ | null) => void` |  |
| `title` | `string` | `"Context"` | Heading on the tray |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- No keyboard table in the public docs.

## Accessibility

- The map is a list labelled with its title; every tile is an item with its name, kind and tokens
- The fill level is text on the tray – its color is extra, not the only signal

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
