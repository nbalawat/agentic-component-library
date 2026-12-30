# Approval Gates

The approval requests of an agent run as a stack of cards – the one to decide now on top with the diff or arguments, approve, reject or change it, then the next rises

- Slug: `approval-gates`
- Section: Agents
- Public reference: https://www.affectui.com/components/approval-gates
- License of the reference: Pro public docs; source not used

## When to use

- Human-in-the-loop for agent runs: every tool call, file change, sub-agent or message that needs a person before it goes out
- A run that pauses on approvals – who asks, what exactly and why, with the diff or the arguments right on the card
- Reviewing several requests one after another, and seeing afterwards what was approved, changed or rejected

## When not to use

- Setting how much an agent may do on its own – use Autonomy Dial
- Steering a run while it works, without stopping it – use Agent Steering
- Every message and request of many agents in one place – use Agent Inbox

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `gates` | `ApprovalGate[]` | – | Every gate of the run, in the order they came up – open ones form the stack, the rest the Decided list |
| `task` | `string` | – | What the run is about – shown muted next to the title |
| `live` | `boolean` | `false` | The run is still going: with nothing open it reads Running, and new requests slide in behind the stack |
| `onDecide` | `(id, decision: "approved" \ | "edited" \ | "rejected", value?: string) => void` |
| `title` | `string` | `"Approvals"` | Heading of the block on top |
| `className` | `string` | – | Extra class on the root |
| `ApprovalGate` | `{ id, agent, avatar?, kind, action, reason, status, at?, input?, diff?, files?, context?, holds?, note? }` | – | kind: "tool" |

## Keyboard

- ← / →: In the stack: the previous and next open request – the focus moves to its Approve
- Tab: Through the card on top – its data scrolls with the arrow keys – to Edit, Reject and Approve
- ⌘ / Enter: While editing: approve with your changes
- Esc: While editing: back without changes – the focus returns to Edit
- Enter / Space: On a decided row: open or close it

## Accessibility

- The stack is a group that says how many requests wait and which one is on top; after a decision, focus moves on to the next card's Approve
- Every decision is announced politely – what was decided and how many requests are left
- Diff lines say Added and Removed for screen readers; status is never color alone – Blocking, Approved and Stopped the run are words

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
