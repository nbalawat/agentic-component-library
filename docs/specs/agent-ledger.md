# Agent Ledger

Everything an agent changed in your systems, each change with an undo – pointing at Undo shows what builds on it and what can't be taken back

- Slug: `agent-ledger`
- Section: Agents
- Public reference: https://www.affectui.com/components/agent-ledger
- License of the reference: Pro public docs; source not used

## When to use

- An agent works in real systems – code, payments, CRM, docs, chat – and people need to see what it changed and take it back
- An audit trail next to a run, with before and after for every change
- Anywhere undo needs to be honest about consequences: what goes with it, and what can't be undone

## When not to use

- Approving a change before it happens – use Approval Card or Review Center
- Where the time of one run goes – use Trace Waterfall
- A single decision the agent can't take alone – use Decision Tree

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `entries` | `LedgerEntry[]` | – | { id, action, target?, system, icon?, at, change?, detail?, reversible?, dependsOn? } – every change, any order; newest shows first |
| `change` | `[before, after]` | – | Per entry – shown as before (struck) → after; or pass detail for a single line |
| `dependsOn` | `string[]` | – | Per entry – the changes it builds on; undoing one of those undoes this one too, if it can be |
| `reversible` | `boolean` | `true` | Per entry – false for things that can't be taken back (a sent email, a payout): no Undo, and "Can't undo" when something it builds on is undone |
| `agent` | `string` | – | Who made the changes, next to the title |
| `now` | `number` | – | The clock for "2m ago" (epoch ms) – defaults to now, kept fresh |
| `undone / defaultUndone` | `string[]` | – | Ids of undone changes, controlled or not |
| `onUndo / onRedo` | `(ids: string[]) => void` | – | The change and its reversible dependents – revert or reapply them |
| `pointAt` | `string \ | null` |  |
| `title` | `string` | `"Ledger"` | Heading of the bar |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Tab: Moves through the Undo and Redo buttons; focusing Undo shows what goes with it
- Enter / Space: Undoes or redoes the focused change

## Accessibility

- The ledger is an ordered list labelled with its title, newest first
- Undo is labelled with the change and how many changes build on it; Redo with the change
- Before → after is plain text; the arrow is read as "to"

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
