# Running Now

A live status of background agent tasks for a header or sidebar – one quiet pill that opens into the tasks with their steps, Pause and Resume, and Open on the ones waiting for you

- Slug: `running-now`
- Section: Agents
- Public reference: https://www.affectui.com/components/running-now
- License of the reference: Pro public docs; source not used

## When to use

- An app header or sidebar that should always say what the agents are doing in the background – and whether any of it waits for you
- Pausing, resuming or opening a task from anywhere, without going to a full task list

## When not to use

- The full list of tasks with filters and details – use the Agent / Tasks screen
- One run step by step – use Agent Monitor or Trace Waterfall
- A decision with its context – use Approval Gates or Decision Inbox

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `tasks` | `RunningTask[]` | – | { id, title, step, done, total, state } – in the order they should be listed; the list keeps that order, so rows never swap places |
| `state` | `"running" \ | "paused" \ | "needs-you" \ |
| `onPause / onResume` | `(id) => void` | – | The icon button on a running or paused row |
| `onOpen` | `(id) => void` | – | A click on a row, or Open on a task that needs you |
| `onOpenAll` | `() => void` | – | Shows the "Open Tasks" footer and runs on click |
| `defaultOpen` | `boolean` | `false` | Starts open |
| `open / onOpenChange` | `boolean / (open) => void` | – | Control the popover from outside |
| `align` | `"start" \ | "end"` | `"end"` |
| `labels` | `Partial<RunningNowLabels>` | – | Every word: title, running, needsYou, needsYouOne (for exactly one – "1 needs you"; falls back to your needsYou), needsYouBadge, paused, pausedCount (the trigger when only paused tasks are left – "5 paused"), done, pause, resume, open, openAll, empty, idle (nothing at all – "No tasks running") |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Enter / Space: On the trigger: opens the list and moves to the first task, or closes it
- ↓ / ↑: On the trigger: opens the list and moves to the first or the last task
- ↑ / ↓ / Home / End: Moves between the tasks – from a row or from its button
- Tab: From a task to its Pause, Resume or Open button, then on to the next task
- Esc: Closes the list and puts focus back on the trigger

## Accessibility

- The trigger says the whole summary – "Background tasks: 3 running, 2 need you" – and has aria-haspopup, aria-expanded and aria-controls
- The list is a dialog named "Background tasks"; a click outside or tabbing out of it closes it
- Each row is a button that reads its title, state, step and steps – "Ingest pipeline – running. Embedding chunks. 2 of 4 steps"
- Every icon button names its task – "Pause Ingest pipeline", "Open Refund review – needs you"
- A polite live region says when a task starts waiting for you or finishes
- Focus never drops to the page: Pause and Resume keep it on the same button, and when a task finishes (or leaves the list) it moves to that row or the nearest one
- Focus rings show for the keyboard only (:focus-visible), in light and dark

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
