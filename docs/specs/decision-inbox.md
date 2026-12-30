# Decision Inbox

Open decisions with two quick answers each – answered ones confirm and fold away

- Slug: `decision-inbox`
- Section: Feedback
- Public reference: https://www.affectui.com/components/decision-inbox
- License of the reference: Free public docs

## When to use

- Dashboards or agents that need a quick yes / no from a person before they continue
- Approvals, renewals and alerts that can be answered with one click

## When not to use

- Decisions that need a form or a longer explanation – link to a page instead
- Plain notifications without an answer – use a toast or an activity list

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `decisions` | `Decision[]` | – | id, title, detail, primary and secondary answer, and collapsed to start folded |
| `onDecide` | `(decision, answer: "primary" \ | "secondary") => void` |  |
| `className` | `string` | – | Extra class on the tray |

## Keyboard

- Tab: Move between the answers and folded decisions
- Enter / Space: Pick an answer or open a folded decision

## Accessibility

- The heading with the count is a live region, so the new count is announced
- The confirmation after an answer is a status message; folded-away rows are inert

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
