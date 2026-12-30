# Decision Tree

An agent stuck on a decision lays out its options as a tree – consequences of each branch, risky ones marked, its pick highlighted – and you choose a path or write your own

- Slug: `decision-tree`
- Section: Agents
- Public reference: https://www.affectui.com/components/decision-tree
- License of the reference: Pro public docs; source not used

## When to use

- An agent hits a fork it shouldn't take alone – it asks how to proceed and shows what each way would change
- Backend calls without much to look at: data cleanups, refunds, rollouts, escalations – the consequences are the content
- When the agent has a preference but a person decides – its pick is marked, the other ways stay one click away

## When not to use

- Reviewing finished work – a diff, an email, a refund – one item after another: use Review Center
- One action that only needs a yes or no, with a countdown – use Approval Card
- A few quick questions with two answers each – use Decision Inbox
- An agent asking for access to a tool or scope – use Permission Request

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `decisions` | `Decision[]` | – | { id, question, context?, agent, model?, icon?, risk?, options } – everything waiting for a call; decided ones leave, new ids join at the end |
| `options` | `DecisionOption[]` | – | Per decision, two to four – { label, effects?, pick? }; effects are what the branch leads to, one line each; pick marks the agent's own preference |
| `effects` | `DecisionText[]` | – | Per option – a string, or an array of strings and { text, note, source? } flags; flags are marked and explain themselves on hover, focus or F |
| `risk` | `"high" \ | "medium" \ | "low"` |
| `onChoose` | `(decision, choice) => string \ | void \ | Promise<string \ |
| `allowOther` | `boolean` | `true` | Shows the "Other…" branch for your own instruction |
| `ref` | `Ref<DecisionTreeHandle>` | – | hover, choose, setOther, send, next, previous, peek |
| `title` | `string` | `"Decisions"` | Heading of the bar |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- 1 / 2 / 3 / 4: Picks a branch; the number after the last option opens "Other…"
- Enter: In "Other…": sends your instruction – Shift+Enter starts a new line
- ArrowRight / ArrowLeft: Next and previous decision (J and K too)
- F: Shows the agent's note on the next flagged consequence
- Esc: Closes "Other…" or a note

## Accessibility

- Every branch is a real button labelled with its option and, where it applies, "the agent's pick"; shortcuts are set with aria-keyshortcuts
- Flagged consequences are focusable and point to their note with aria-describedby (role tooltip)
- The "Other…" field is a labelled textarea; it has no focus ring of its own – its outline darkens instead, so focus stays visible
- Picks, instructions and the agent's answers are announced in a polite live region
- The lines are decoration and hidden from assistive tech

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
