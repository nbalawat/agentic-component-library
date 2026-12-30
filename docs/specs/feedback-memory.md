# Feedback Memory

See how an agent turns your corrections into rules it keeps – every piece of feedback joins the rule it became, and new rules wait for you to keep or forget them

- Slug: `feedback-memory`
- Section: Agents
- Public reference: https://www.affectui.com/components/feedback-memory
- License of the reference: Pro public docs; source not used

## When to use

- An agent learns from the corrections people give it – in support replies, drafts or reviews – and you want to show what it took away
- Letting people check a rule before the agent keeps it: every new rule asks Keep or Forget
- Showing which feedback a rule came from and how often the agent has used it since, so people trust the memory

## When not to use

- Several agents voting on one answer – use Agent Consensus
- One agent changing its mind source by source – use Belief Trail
- An agent checking its own draft against a bar before it answers – use Self-Review Loop

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `feedback` | `MemoryFeedback[]` | – | { id, text, author?, source?: { label, icon? }, at?, rule? } – what people told the agent; rule is the id of the rule it became, left out while the agent is still learning from it; icon is the source's logo, about 14px |
| `rules` | `MemoryRule[]` | – | { id, text, topic?, color?, used?, state? } – what the agent learned; state "new" asks Keep or Forget, "kept" is part of its memory; used is how often it applied the rule since |
| `onKeep` | `(rule: string) => void` | – | Called when a new rule is kept – without it the component keeps the rule itself |
| `onForget` | `(rule: string) => void` | – | Called when a new rule is forgotten – without it the component lets the rule go itself |
| `agent` | `{ id: string; name: string; color?: string }` | `{ id: "writer", name: "Writer" }` | The agent that learns – its pixel mark and name sit above the rules |
| `limit` | `number` | `8` | How many of the newest corrections show – older ones are counted as "+32 earlier" above the list and still back their rules |
| `title` | `string` | `"Feedback memory"` | Read to screen readers – the component shows no title row, put it under your own heading |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Tab: Moves to Keep and Forget on a new rule
- Enter / Space: Keeps or forgets the rule

## Accessibility

- A labelled region with two lists: your feedback and what the agent learned
- Every piece of feedback is read with the rule it became, "still learning from it" or "not kept"
- Whether the agent is learning, how many rules it keeps and how many wait for review is announced politely when it changes
- Lines, dots, rings and strength bars are decoration and hidden from screen readers; every rule says how many corrections it came from

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
