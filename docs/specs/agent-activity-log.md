# Agent Activity Log

Everything an agent did on a run as a log you read like a story – sub-agents branch off on their own lanes and merge back in, questions wait right in the log

- Slug: `agent-activity-log`
- Section: Agents
- Public reference: https://www.affectui.com/components/agent-activity-log
- License of the reference: Pro public docs; source not used

## When to use

- Showing everything an agent did on a run in plain sentences – what it read, edited, called and ran, with the files and tools as chips
- Runs where the agent hands work to sub-agents: each gets a lane of its own beside the main run and joins back in where its work is merged
- Keeping people in the loop: messages arrive as quotes and questions wait with Approve and Not now, right in the log

## When not to use

- Rewinding a run to an earlier point and trying again – use Agent Checkpoints
- Who started whom inside one run, as a tree – use Agent Tree
- How long each step took, on a time axis – use Trace Waterfall

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `entries` | `ActivityEntry[]` | – | { id, kind, agent?, action, chip?, after?, quote?, badge?, status?, answer?, at?, group?, thread?, merges? } in the order they happened – pass them again whenever one is added or changes |
| `kind` | `"read" \ | "edit" \ | "tool" \ |
| `chip` | `{ label, icon?, href? }` | – | Per entry – the file, tool, thread or PR as a small chip; with href it opens in a new tab |
| `thread` | `string` | – | Per entry – the sub-agent's thread it belongs to; leave out for the main run. A thread forks off the main entry right before its first entry |
| `merges` | `string[]` | – | Per main entry – the threads it merges; their lanes join back in here. A thread nobody merges stays in its lane |
| `status` | `"running" \ | "done" \ | "failed"` |
| `agents` | `ActivityAgent[]` | – | { id, name, color?, person? } – the mark and name before each entry; one agent alone is blue, a person is the full mark in ink |
| `onAnswer` | `(entry, answer: "approved" \ | "denied") => void` |  |
| `task` | `string` | – | What the run is for, next to the title |
| `formatTime` | `(at: Date) => string` | `9:12 AM` | Formats at |
| `title` | `string` | `"Activity"` | Shown on top |
| `empty` | `string` | `"Nothing happened yet"` | Shown without entries |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Tab: Moves to the log, then through its links and the Approve and Not now buttons
- ↑ / ↓: Scrolls the log once it has focus
- Enter / Space: Opens a chip's link or answers a question

## Accessibility

- The log is a labelled region that can be focused and scrolled from the keyboard; the card shows the focus ring
- Every entry starts with what kind of thing happened for screen readers – "Edit:", "Question:" – then reads as one sentence
- Times are <time> elements with a machine-readable date
- The count on top – or "Working" while the agent works – is announced politely when it changes
- The rail is decoration and hidden from screen readers; status is never color alone – failures have a badge, answers are written out

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
