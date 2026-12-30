# Case Model

An open case worked by agents and people as a CMMN case plan – stages, tasks that start once their entry criterion holds, optional tasks someone has to plan, milestones

- Slug: `case-model`
- Section: Agents
- Public reference: https://www.affectui.com/components/case-model
- License of the reference: Pro public docs; source not used

## When to use

- Agents working an open case rather than a fixed flow – insurance claims, support tickets, KYC checks, onboarding – where work starts as soon as what it needs is there
- Showing why a task hasn't started yet: its diamond stays hollow and its card lists what it still waits for
- Cases with people in the loop – approvals that wait for someone, optional tasks someone has to plan first

## When not to use

- A fixed order of steps, lane by lane – use Handoff Swimlanes
- Steps that fire only when every input holds a token, with parallel branches joining – use Petri Net
- Steps over time with their duration – use Trace Waterfall or Agent Timing

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `cases` | `CaseFile[]` | – | { id, name, detail?, color?, stages, items?, tasks, milestones?, planned? } – several cases as folder tabs, overlapping a little – the open one in front in the folder's white, the others further back a step darker each; each tab's folder icon in its color on a light tint of it (default the palette in order); a click or the arrow keys open one: it comes forward, the open one steps back, the old case fades out as the new one fades in, its run starting fresh. Leave it out for one case given by the props below |
| `defaultCase` | `string` | – | The case open first – default the first |
| `onCaseChange` | `(caseId: string) => void` | – | Called when another case's tab is opened |
| `name` | `string` | – | One case: its name, on the folder's tab |
| `detail` | `string` | – | One case: a line about it – shown when you hover its tab |
| `stages` | `CaseStage[]` | – | { id, label } – side by side as very light gray, dashed areas, in order |
| `items` | `CaseItem[]` | – | { id, label, at? } – the case file along the top: documents and data. at is when it comes in, in milliseconds after the case opens; until then it shows dashed with a clock |
| `tasks` | `CaseTask[]` | – | { id, stage, label, kind, by, agentId?, color?, photo?, logo?, entry?, optional?, takes? } – gray trays with a white lower row, stacked in their stage. kind "agent" draws its pixel mark (from agentId, in color), "person" their photo and waits for approval, "tool" its logo. entry lists the items, tasks and milestones it waits for – all of them; optional makes it a dashed, discretionary task that runs only once planned; takes is how long it runs |
| `milestones` | `CaseMilestone[]` | – | { id, stage, label, entry? } – pills under the tasks of their stage, a check once everything in entry is done |
| `planned` | `string[]` | – | Optional tasks planned from the start |
| `autoApprove` | `boolean` | – | A person's task approves itself after a moment, as if they'd decided – default true. Off, only Approve in its card does |
| `loop` | `boolean` | – | Open the case again once it's closed – default true |
| `onApprove` | `(taskId: string) => void` | – | Called when Approve is pressed in a person's task card |
| `onPlan` | `(taskId: string) => void` | – | Called when Plan task is pressed in an optional task's card |
| `className` | `string` | – | Extra class on the root – set the color variables on it, e.g. --ui-csm-blue |

## Keyboard

- Tab: The open case's tab, Pause and Restart, then each task and milestone in turn
- ← / → / Home / End: On the tabs: opens the case before or after, the first or the last
- Enter / Space: Opens its card below it – stage, when it started or how long it took, and everything it waits for, each ticked once there; Approve or Plan task where it applies. The focus moves into the card
- Esc: Closes the card and puts the focus back on the task

## Accessibility

- Every task is a button that reads its name, who does it, its state and whether it's optional; milestones read whether they're reached
- Several cases are a tablist – each tab says its case and whether it's open; only the open one sits in the tab order
- The case file is a list – each document says whether it's in yet
- A polite live region (not shown) says what just happened – a task started or done, a document in, a milestone reached
- The run holds while a card is open; focus rings show for the keyboard only (:focus-visible)
- Names in any script keep their own direction – the case plan and its cards read left to right, also in RTL

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
