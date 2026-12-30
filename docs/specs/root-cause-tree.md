# Root Cause Tree

How an agent finds out why a run failed, as a fault tree – it checks one hypothesis after another, rules some out, confirms the cause, and the way up to the failure lights up

- Slug: `root-cause-tree`
- Section: Agents
- Public reference: https://www.affectui.com/components/root-cause-tree
- License of the reference: Pro public docs; source not used

## When to use

- Showing how an agent debugs a failed run – every hypothesis it has, which it ruled out and which turned out to be the cause
- Postmortems for agent runs: the failure on top, the way down to what really broke, with the proof for each step
- Anywhere causes combine – an OR where one is enough, an AND where only several together break it

## When not to use

- Who started whom in a run – use Agent Tree
- Rewinding a run to an earlier point – use Agent Checkpoints
- A plain list of findings without causes – use Agent Findings

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `failure` | `Cause & { detail?: string }` | – | The failure on top – its children are the first hypotheses; detail is a short line next to its badge, e.g. "4 of 12" |
| `children` | `Cause[]` | – | Per cause: { id, title, icon?, files?, gate?, status?, verdict?, evidence?, at?, children? } – the hypotheses under it, as deep as you need |
| `icon` | `ReactNode` | – | Per cause: a small mark before the title, e.g. the logo of the tool or service it's about – it turns gray when ruled out |
| `files` | `string[]` | – | Per cause: the files it touches – the first shows as a chip on the card, the rest as "+2"; the evidence card lists them all with their full path |
| `gate` | `"or" \ | "and"` | `"or"` |
| `status` | `"open" \ | "checking" \ | "ruled-out" \ |
| `verdict` | `string` | – | Per cause: why it was ruled out or confirmed, in a sentence – shown with its evidence |
| `evidence` | `{ kind, source?, content }` | – | Per cause: the proof – kind is its label ("Log", "Diff", "Tool call"), content the lines, shown as code |
| `onAction` | `(cause, action: "fix" \ | "retry") => void` |  |
| `formatTime` | `(ms: number) => string` | `0:42` | Formats when a cause was checked (at) |
| `title` | `string` | `"Root cause"` | Heading of the bar |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- ↑ / ↓: Up to the parent, down to the first child – narrow, the previous and next row
- ← / →: Along the row, from one branch into the next – narrow, out to the parent and in to the first child
- Home / End: The failure on top, the last hypothesis
- Enter / Space: Shows that cause's evidence; again goes back
- Tab: From the tree on to the evidence – its code scrolls with the arrow keys – and Fix it / Retry from here
- Esc: Back to what the agent works on

## Accessibility

- The hypotheses are a tree with one tab stop; every card says its title, how it stands and, for a split, whether any or all of the ones below cause it
- The evidence under the tree is announced politely when it changes
- Status is never color alone: ruled out, confirmed and root cause are words, and ruled-out lines are dashed

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
