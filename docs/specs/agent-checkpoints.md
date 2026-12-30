# Agent Checkpoints

An agent's run as a line of checkpoints, like git for agents – rewind to any of them and a new attempt branches out of it, while the one it left fades back but stays

- Slug: `agent-checkpoints`
- Section: Agents
- Public reference: https://www.affectui.com/components/agent-checkpoints
- License of the reference: Pro public docs; source not used

## When to use

- Long agent runs where a wrong turn shouldn't cost the whole run – rewind to the last good checkpoint and let it try again
- Showing that nothing is lost: an attempt you rewound from stays visible, faded, and you can go back to it
- Coding agents, research agents, anything that saves its state step by step

## When not to use

- Steps of a plan that haven't happened yet – use Agent Plan
- How long each step took against its plan – use Plan vs Actual
- Several agents at once – use Agent Fleet

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `checkpoints` | `Checkpoint[]` | – | { id, title, icon?, parent?, status?, at?, files?, cost? } in the order they were taken – pass them again whenever one is added or changes; icon is a small mark before the title, e.g. the logo of the tool it worked with |
| `parent` | `string` | – | Per checkpoint, the one it follows – a checkpoint whose parent already has a later one starts a new attempt on its own lane |
| `status` | `"running" \ | "done" \ | "failed" \ |
| `head` | `string` | `the last checkpoint` | Id of the checkpoint the agent stands on – the way to it is blue, everything off it fades back |
| `onRewind` | `(checkpoint: Checkpoint) => void` | – | Rewind was pressed – add a new checkpoint with this one as its parent, and move head to it |
| `task` | `string` | – | What the run is for, next to the title |
| `formatTime` | `(ms: number) => string` | `0:42 / 1:05` | Formats at |
| `formatCost` | `(amount: number) => string` | `dollars, e.g. "$0.42"` | Formats the total in the bar on top |
| `title` | `string` | `"Checkpoints"` | Heading of the bar |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- ↑ / ↓: Moves between the checkpoints
- Home / End: Jumps to the first or the last checkpoint
- Enter / Space: Rewinds to the focused checkpoint

## Accessibility

- The checkpoints are an ordered list with one tab stop; the arrow keys move between them
- Every row says its title, its attempt, its status and whether it's current or left behind; the current one has aria-current="step"
- The Rewind button is a pointer shortcut – from the keyboard, Enter on the row does the same
- The count in the bar on top is announced politely when it changes
- Status is never color alone: failed has a badge, stopped says so, the current checkpoint is announced

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
