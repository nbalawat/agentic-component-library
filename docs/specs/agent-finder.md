# Agent Finder

A multi-agent run as a macOS Finder window – every agent a folder, every tool call a document, with Quick Look for what was sent and what came back

- Slug: `agent-finder`
- Section: Agents
- Public reference: https://www.affectui.com/components/agent-finder
- License of the reference: Pro public docs; source not used

## When to use

- Browsing a multi-agent run the way people browse files – every agent a folder, its subagents inside, every tool call a document
- Looking back at what each agent did: open a document and Quick Look shows what the tool was sent and what came back
- A run people want to arrange and act on themselves – drag folders where they like them, pause, restart or retry from a right-click

## When not to use

- Who does what when, and where work is handed over – use Handoff Swimlanes or Agent Metro Map
- The hierarchy at a glance, all at once – use Agent Tree or Agent Org Chart
- Every message and tool call in time order – use Agent Sequence or Trace Waterfall

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `agents` | `FinderAgent[]` | – | The top folder's contents – { id, name, status?, model?, logo?, task?, tokens?, cost?, updated?, progress?, children?, files? } |
| `status` | `"running" \ | "waiting" \ | "failed" \ |
| `progress` | `number` | – | 0–1 – the bar under a running agent's folder; without it the bar shimmers |
| `children / files` | `FinderAgent[] / FinderFile[]` | – | The folder's contents – subagents first, then documents, like Finder sorting folders on top |
| `FinderFile` | `object` | – | { id, name, type?, logo?, tool?, detail?, size?, duration?, updated?, failed?, request?, response? } – type defaults to the name's extension |
| `title / subtitle` | `string` | – | The top folder's name, and a line under it – when the run started, how long it took |
| `defaultView` | `"icons" \ | "list"` |  |
| `onOpen / onOpenFile` | `(agent) => void / (file, agent) => void` | – | An agent's folder or a document opened – with a double-click, Enter or the menu |
| `onSelect` | `(agent \ | null, file?) => void` |  |
| `onAction` | `(action, agent, file?) => void` | – | Something picked in the right-click menu – open, info, quick-look, pause, start, restart, duplicate, copy-id, retry, copy-request, copy-response, remove |
| `onArrange` | `(positions, folder \ | null) => void` |  |
| `className` | `string` | – | An extra class on the root |

## Keyboard

- No keyboard table in the public docs.

## Accessibility

- The icon view is a listbox and the list a treegrid – one item is in the tab order, the arrows move between them
- In the icon view the arrows go to the nearest icon in that direction, wherever the icons were put; Home and End go to the first and last in reading order
- Enter opens a folder or a document, Space opens Quick Look, ⌘↑ or Backspace goes up, ⌘[ and ⌘] go back and forward; → and ← open and close folders in the list
- ⌥ and an arrow move the selected icon by one place – the keyboard's way to drag
- Shift F10 or the menu key opens the right-click menu; a long press does on a touch screen. The menu moves with the arrows, Home, End and first letters; Esc closes it and focus goes back
- Every item reads as its name, its status and what it holds – "Writer, Waiting, 2 subagents, 1 document" or "staging-login.log, Log file, failed"
- Quick Look and Get Info are dialogs that keep focus inside and give it back when they close
- A focus ring shows only for the keyboard

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
