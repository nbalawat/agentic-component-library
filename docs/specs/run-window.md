# Run Window

When an agent may run, as a block on a time ruler with its pixel mark and a thin line for now – drag the window or its grips to move it

- Slug: `run-window`
- Section: Agents
- Public reference: https://www.affectui.com/components/run-window
- License of the reference: Pro public docs; source not used

## When to use

- When an agent may run – a nightly reindex, a sync window, quiet hours for outreach – and letting people move that window
- A dashboard tile next to other agent chart cards, with now moving along

## When not to use

- A list of upcoming runs – use Scheduled Runs
- How far one run is – use Run Transit

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `range` | `[number, number]` | – | The ruler, in minutes from midnight – e.g. [510, 690] for 08:30 to 11:30 |
| `start / end` | `number` | – | The window, in minutes from midnight; kept inside the ruler and at least two steps long |
| `now` | `number` | – | Now, in minutes – a thin line; before the window it says when it starts, inside it the part behind now is strong |
| `onChange` | `(start, end) => void` | – | Makes the window movable – drag it, drag its grips, or use the arrow keys |
| `step` | `number` | `5` | What the window snaps to, in minutes |
| `agent` | `{ id: string; name: string }` | – | The agent that runs in it – its pixel mark and name sit in the window |
| `label` | `string` | `"Run"` | What runs – under the ruler, with the window's length |
| `title` | `string` | `"Run Window"` | Heading on the frame |
| `icon` | `ReactNode` | – | A small mark before the title – defaults to a calendar, in red |
| `actionLabel / onAction` | `string / () => void` | `"Open"` | The button on the top right – it shows when onAction is given |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Tab: Moves to the window, its start grip, its end grip and Open
- ArrowLeft / ArrowRight: On the window: moves it by a step; on a grip: moves that end. With Shift: 30 minutes

## Accessibility

- The window and both grips are sliders that read their times, e.g. "09:00 to 10:00"
- How long it is and when it starts are plain text under the ruler

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
