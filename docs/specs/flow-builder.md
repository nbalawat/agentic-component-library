# Flow Builder

An automation drawn as a top-down flow you build in place – a + on every line adds a step, If / else forks into named paths, and a test run sends a light down the line

- Slug: `flow-builder`
- Section: Agents
- Public reference: https://www.affectui.com/components/flow-builder
- License of the reference: Pro public docs; source not used

## When to use

- Automation and agent products where people put together what happens after a trigger – onboarding, routing, follow-ups
- A flow that branches on a condition, built and tested in place, inside a settings page, a side panel or a dialog

## When not to use

- A free-form graph where anything connects to anything – this is a top-down flow with forks; use a canvas library
- Reviewing an agent's own plan before it runs – Agent Plan is made for that
- Watching runs that already happened – Trace Waterfall and Run Replay show those

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `string` | `"Untitled workflow"` | The workflow's name, in the header |
| `steps / defaultSteps / onStepsChange` | `FlowStep[]` | – | The flow, controlled or not – the first step is the trigger. A step is { id, kind, title, detail?, note?, icon?, paths? } – note is the line that shimmers while it runs |
| `kind` | `"trigger" \ | "action" \ | "agent" \ |
| `icon` | `"webhook" \ | "schedule" \ | "form" \ |
| `templates` | `{ kind; title; detail?; icon?; paths? }[]` | – | What the + menu offers – paths names the paths of a new If / else |
| `triggers` | `FlowTemplate[]` | – | What Add a trigger offers while the flow is empty |
| `status` | `Record<string, "idle" \ | "running" \ | "done" \ |
| `selected / defaultSelected / onSelect` | `string \ | null` |  |
| `onRun / onStop` | `() => void` | – | Run test, and Stop while it runs; Run test needs onRun and at least two steps |
| `height` | `number` | `420` | Height of the canvas in px – it scrolls and pans inside |
| `className` | `string` | – | Extra class on the card |

## Keyboard

- Tab: Through the steps and the + on each line
- ↑ / ↓ / Home / End: From step to step, in reading order – into the paths too
- Enter / Space: Select a step, or open the + menu
- ⌥ / ↑ / ↓: Move the step up or down in its path
- ⌫: Remove the step – the one before it gets the focus; an If / else hands its first path's steps back up
- ⌘ / Z: Undo the last change
- Esc: Close the menu, then clear the selection

## Accessibility

- Each step is a toggle button (aria-pressed) whose status – Running, Passed, Failed, Skipped – is read with it
- Every + is named for where it adds: “Add a step after Research the company”, “Add a step at the start of Self-serve”
- The menu is a real menu: it opens with the focus on its first item, arrows move, Esc returns to the +
- Run results, removals and Undo are announced in a polite live region

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
