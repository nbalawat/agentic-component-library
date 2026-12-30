# Decision Table

An agent deciding by a DMN decision table – the request on top, rules below checked row by row until the matching rule lights up with its outputs

- Slug: `decision-table`
- Section: Agents
- Public reference: https://www.affectui.com/components/decision-table
- License of the reference: Pro public docs; source not used

## When to use

- An agent that decides by business rules – refunds, approvals, routing, pricing – and should show exactly why
- Making a policy auditable: every condition is visible, and every decision points at the rule that made it
- Next to a process diagram (Handoff Swimlanes) as the decision behind one of its diamonds – the DMN partner of BPMN

## When not to use

- A branching path the agent took step by step – use Decision Tree
- A single decision a person has to make – use Decision Card or Approval Card
- Routing traffic between models – use Model Router

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `string` | – | The decision's name, in the head |
| `inputs` | `DecisionInput[]` | – | The input columns – { id, label, type?, format?, width? }. format turns a request's value into its chip text; width is the column's weight against the others (default 1) |
| `outputs` | `DecisionOutput[]` | – | The output columns, right of a quiet divider (where DMN draws its double rule) – { id, label, width? } |
| `rules` | `DecisionRule[]` | – | One row per rule – { id, when, then, note? }. when maps input ids to DMN conditions (a missing one is "-", anything); then maps output ids to text or { text, tone?, logo? } – tone ok, warn, bad or info makes a badge |
| `hitPolicy` | `"U" \ | "F" \ | "P" \ |
| `request` | `DecisionRequest` | – | The request being decided – { id, name, photo?, source?, detail?, values }. A new id starts the check |
| `agent` | `{ id, name }` | – | The agent that decides – its pixel mark twinkles while it checks |
| `version` | `string` | – | A small tag beside the name – "v3" |
| `history` | `DecisionRequest[]` | – | Earlier requests as faces in the foot – with onPick, a click checks one again |
| `onPick` | `(requestId: string) => void` | – | Called when a face in the foot is clicked |
| `onDecide` | `(ruleIds: string[]) => void` | – | Called once a check is finished, with the rules that matched |
| `pace` | `number` | – | Milliseconds per rule while checking – default 420 |
| `className` | `string` | – | Extra class on the root – set the color variables on it, e.g. --ui-dmn-blue |

## Keyboard

- Tab: One stop for the rules, then the faces in the foot
- ↑ / ↓: The rule before or after
- Home / End: The first or the last rule
- Enter / Space: Opens the rule's card – every condition against the request; Esc closes it

## Accessibility

- The rules are a table with column headers; each rule reads its number and whether it matched
- Every checked cell reads true, false or unknown; the rule's card lists each condition with the request's value
- A polite live region says which rule is being checked and which one matched
- Focus rings show for the keyboard only (:focus-visible)

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
