# Agent Consensus

Several agents answer the same question and you see where they agree – their lines swing over as they change their minds, and whoever still disagrees says why

- Slug: `agent-consensus`
- Section: Agents
- Public reference: https://www.affectui.com/components/agent-consensus
- License of the reference: Pro public docs; source not used

## When to use

- Several agents answer the same question – which database, which fix, which plan – and you want to see where they agree
- Debates over rounds: agents read each other and change their minds, and the board shows who moved where
- Decisions that need a majority: the answer most agents pick becomes the consensus, and whoever still disagrees says why

## When not to use

- One judge comparing answers two at a time – use Judge Bracket
- Several attempts at the same task with the best one picked – use Parallel Attempts
- One agent checking its own work round after round – use Self-Review Loop

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `agents` | `ConsensusAgent[]` | – | { id, name, color? } – the agents on the left; without a color they take blue, purple, pink, orange and teal in turn |
| `options` | `ConsensusOption[]` | – | { id, label, detail?, icon? } – the answers on the right; detail is a few words on the right under the label, icon a small 14px icon before it |
| `votes` | `ConsensusVote[]` | – | { agent, option?, reason? } – one per agent, its latest pick; reason is shown when it disagrees with the consensus |
| `quorum` | `number` | `0.5` | The share of agents that must agree – more than this share makes a consensus |
| `round` | `number` | – | The round of the debate, shown in the status while it runs |
| `question` | `string` | – | What the agents answer, next to the title |
| `title` | `string` | `"Consensus"` | Shown on top |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Tab: Nothing to focus – the board is read, not operated; put actions like Accept next to it

## Accessibility

- A labelled region; the agents and the answers are lists, each agent read with its pick, each answer with its votes
- Where the vote stands – "Round 1 · 3 of 5 answered", "4 of 5 agree", "No consensus" – is announced politely when it changes
- The lines, ports and progress circle are decoration and hidden from screen readers
- The consensus is never color alone: its answer says "Consensus" in words and the dissent is written out

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
