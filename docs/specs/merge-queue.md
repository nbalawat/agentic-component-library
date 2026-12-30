# Merge Queue

Branches waiting to land on main, merged one after the other – a live graph of every branch with its commits, drawn back into main as it merges

- Slug: `merge-queue`
- Section: Agents
- Public reference: https://www.affectui.com/components/merge-queue
- License of the reference: Pro public docs; source not used

## When to use

- Several branches land on main one after the other – show which one is on its way, which wait and which are in
- Coding agents that open their work as branches, merged by a bot in a fixed order
- To see at a glance which branch stopped the queue with a conflict

## When not to use

- The commits of a single branch – use Commit Trail
- What agents do step by step in a run – use Agent Activity Log
- Agents that are about to touch the same files, before anything is merged – use Conflict Radar

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `branches` | `QueueBranch[]` | – | { id, name, commits, status?, progress?, added?, removed?, commit?, conflicts? } – in the order they merge |
| `branches[].status` | `"queued" \ | "merging" \ | "conflict" \ |
| `branches[].progress` | `number` | – | 0 to 1, how far the merge is – read while the branch is merging or in conflict |
| `branches[].commits` | `number` | – | How many commits it brings; the graph draws up to five of them, the row says the number |
| `branches[].commit` | `string` | – | The commit it became on the target, shown shortened once it is merged |
| `branches[].conflicts` | `number` | – | How many conflicts it ran into, shown at the top while it is in conflict |
| `target` | `string` | – | Where all of them go – "main" by default |
| `title` | `string` | – | "Merge queue" by default |
| `onResolve` | `(branch: QueueBranch) => void` | – | Turns the tag of a branch in conflict into a Resolve button; without it the tag says Conflict |
| `className` | `string` | – | An extra class on the root |

## Keyboard

- No keyboard table in the public docs.

## Accessibility

- The graph is a picture of the list below it and hidden from screen readers – everything in it is there as text
- The line at the top, such as "Merging 2 of 3" or "3 conflicts", is announced when it changes
- Resolve is a real button that names its branch, with a hit area larger than it looks
- With more than eight branches the list scrolls and can be reached with Tab; ↑ and ↓ scroll it
- Every state is a word too, never only a color
- A focus ring shows only for the keyboard

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
