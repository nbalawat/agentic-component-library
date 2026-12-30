# Agent Plan

An agent's step-by-step plan to review before it runs – rename, drag to reorder, remove or add steps, then watch each one run with live timers and retry from a failed step

- Slug: `agent-plan`
- Section: Agents
- Public reference: https://www.affectui.com/components/agent-plan
- License of the reference: Pro public docs; source not used

## When to use

- An agent is about to do several things in a row and people should agree to the plan first
- Long or expensive runs (tool calls, emails, writes) where a wrong order or an extra step costs real time
- Showing the same plan as it executes – which step is running, how long each took, where it failed

## When not to use

- A single action that needs a yes or no – use Approval Card
- Model reasoning without editable steps – use Thinking State
- A user's own onboarding checklist – use Progress Tracker

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `steps` | `PlanStep[]` | – | Controlled steps: { id, title, detail?, tool?, status?, duration?, error? }. Pair with onChange |
| `defaultSteps` | `PlanStep[]` | `[]` | Initial steps when uncontrolled – edits are kept inside the component |
| `status` | `"draft" \ | "running" \ | "done"` |
| `onChange` | `(steps: PlanStep[]) => void` | – | Every edit during review: rename, remove, reorder, add |
| `onRun` | `(steps: PlanStep[]) => void` | – | "Run plan" pressed – gets the steps in their final order. Set status to "running" here. Also shows "Run again" on the tray once done |
| `onCancel` | `() => void` | – | Shows a Cancel button next to Run plan |
| `onRetry` | `(stepId: string) => void` | – | Shows "Retry from here" under failed steps |
| `title` | `string` | – | The goal of the plan, shown as the heading and used as the list's label |
| `estimate` | `string` | – | Estimated run time shown in review, e.g. "~2 min" |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Tab: Moves between steps, their remove buttons, the Add step field and the actions
- ↑ / ↓: Moves focus to the previous or next step
- Alt / ↑ / ↓: Moves the focused step up or down
- Enter: Renames the focused step; Enter again saves. In Add step: adds the step at the end and keeps the field ready for the next one
- Esc: Cancels a rename
- Delete: Removes the focused step

## Accessibility

- The steps are an ordered list labelled with the plan's title; each step is focusable in review and describes its shortcuts
- Moves, renames, removals and additions are announced in a polite live region ("Moved 'Draft the board memo' to position 3 of 5")
- While running, each step carries its status as text, the active one has aria-current="step", and finished or failed steps are announced
- The drag grip is pointer-only; Alt+arrow keys do the same from the keyboard
- Icon buttons are labelled, focus rings show on keyboard focus only, and the folded-away Add step is inert while running

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
