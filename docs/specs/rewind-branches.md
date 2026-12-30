# Rewind Branches

An agent run with checkpoints, drawn like a git graph – rewind to one and the run forks into a new attempt while the old future stays as a gray dashed line

- Slug: `rewind-branches`
- Section: Agents
- Public reference: https://www.affectui.com/components/rewind-branches
- License of the reference: Pro public docs; source not used

## When to use

- Showing an agent run that failed, was rewound to a checkpoint and tried again from there – as often as it took
- Making clear what a rewind throws away: the old future turns gray, its context is dropped, the retry starts from the checkpoint
- Explaining checkpoints and retries in an agent product, or reviewing why a run needed three attempts

## When not to use

- Sub-agents working side by side and joining back – use Agent Branches
- A list of saved checkpoints to pick one and restore – use Agent Checkpoints
- Several attempts at the same task run in parallel and compared – use Parallel Attempts

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | – | The run's name, in the bar |
| `branches` | `RewindBranch[]` | – | { id, name, parent?, checkpoint?, tasks, checkpoints?, result?, tone?, base? } – in the order they ran; the first is the run itself, every other one a rewind |
| `tasks` | `RewindTask[]` | – | { id, label, start, end, failed?, tool?, tokens? } – seconds on the run's clock; a retry carries on from its checkpoint's time |
| `checkpoints` | `RewindCheckpoint[]` | – | { id, at, label } – where the run was saved; a retry names one with checkpoint |
| `result` | `{ ok: boolean; label: string }` | – | How an attempt ended – a small red or green tag after its last task |
| `agentId` | `string` | – | The agent that runs it – its pixel mark is drawn from it |
| `contextLimit` | `number` | – | The context window in tokens – 200k by default |
| `speed` | `number` | – | How much faster than real time it plays – 5 by default |
| `autoPlay` | `boolean` | – | Plays the run, the rewinds and the retries again and again – on by default; off, or with reduced motion, it shows the end |
| `className` | `string` | – | An extra class on the root |

## Keyboard

- Tab: Pause or Play, then each attempt's name that's on the card

## Accessibility

- Every attempt's name is a button – focusing it lights the attempt and those it came from, like pointing at it; its label says where it started from and how it ended
- Each context bar is labelled with its tokens, what was restored from the checkpoint and what a rewind dropped
- A polite live region announces each rewind and how the run ended
- A focus ring shows only for the keyboard
- The run reads left to right in any page; names and labels keep their own direction

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
