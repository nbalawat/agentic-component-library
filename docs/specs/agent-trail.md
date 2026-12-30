# Agent Trail

The steps an agent works through, as one quiet trail – done steps with their time, the current one branching into live sub-steps, approvals waiting with a dashed ring

- Slug: `agent-trail`
- Section: Agents
- Public reference: https://www.affectui.com/components/agent-trail
- License of the reference: Pro public docs; source not used

## When to use

- Showing where an agent is in a task while it runs – what's done, what it is doing right now and what comes next
- A chat answer, a side panel or a task card that should show the agent's steps without a full trace
- Plans with a step that needs approval – merging, sending, paying – so people see the stop coming

## When not to use

- Reviewing or editing a plan before it runs – use Agent Plan
- Timing and cost of every call in a run – use Trace Waterfall or Cost Waterfall
- The decision itself, when a step waits – use Approval Card or Decision Card

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `steps` | `TrailStep[]` | – | { id, title, state, duration?, status?, startedAt?, gate?, substeps? } – in the order the agent walks them |
| `title` | `string` | – | The task, in a header over the trail with how many steps are done – "3/5". Leave it out for no header |
| `agent` | `{ name: string; logo?: ReactNode }` | – | Who works on it – the agent or model's logo and name in the header, before the count |
| `state` | `"done" \ | "running" \ | "pending" \ |
| `duration` | `number \ | string` |  |
| `status / startedAt` | `string / number` | – | What a running step does right now, shimmering – "Testing" – and when it started (Date.now()) for a live timer next to it |
| `gate` | `boolean` | – | Needs approval before it runs – a dashed orange ring and "Approval" until it is reached, then "Needs you" while state is waiting |
| `tool` | `{ logo: ReactNode; name: string }` | – | Per step – the tool or system it works in (GitHub, Linear, Notion …); its 14px logo sits before the title, faded while the step is still to come |
| `substeps` | `{ id?, title, state?, detail? }[]` | – | What the agent does inside a step – state done (default), running or pending, and a short fact on the right (long ones keep their end: "src/…Wrapper.tsx:1284"). The light runs to the running one; more than six fold to five around it with "+N earlier" and "+N more" |
| `expanded / onExpandedChange` | `string[] / (ids) => void` | – | Which steps show their sub-steps. By default the running one opens, the rest open with a click |
| `onApprove` | `(step: TrailStep) => void` | – | A waiting step was approved – with this (or onDecline) "Needs you" becomes a button that opens Approve and Decline under the row |
| `onDecline` | `(step: TrailStep) => void` | – | A waiting step was declined – update its state in your data to declined |
| `ask` | `string` | – | Per step – what a waiting step asks you to approve, shown above Approve and Decline: "Open PR #482 against main – 3 files, 214 tests passing" |
| `labels` | `Partial<AgentTrailLabels>` | – | Every word: title (the list's name without a header), running, approval, waiting, failed, declined, done, pending, empty (no steps – "No steps yet"), untitled (a step without a title), earlier / more / fewer (the rows that fold long sub-step lists), approve / decline (the two answers to Needs you) |
| `className` | `string` | – | Extra class on the root – set the color variables on it |

## Keyboard

- Tab: Moves to each step that has sub-steps
- Enter / Space: Opens or closes its sub-steps
- Tab / Enter: On "+N earlier" or "+N more": shows every sub-step; "Show fewer" folds them again – focus stays on the row
- Enter: On "Needs you": opens Approve and Decline – focus lands on Approve
- Esc: Closes the answer panel and returns to "Needs you"

## Accessibility

- An ordered list named after the task; the running step and sub-step carry aria-current="step"
- The header count reads "3 of 5 steps done"
- Each step reads its title, state and time – "Read the bug report – Done, 8s"; a step with sub-steps is a button with aria-expanded
- Closed sub-steps are inert, so the keyboard and screen readers skip them
- A step that loses its sub-steps while focused keeps the focus; times, badges and status read in their own direction, so "<1s" stays "<1s" in right-to-left pages
- A polite live region says when a step finishes, fails or waits for you
- Focus rings show for the keyboard only (:focus-visible), in light and dark

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
