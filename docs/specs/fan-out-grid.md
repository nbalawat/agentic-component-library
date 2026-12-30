# Fan-out Grid

One agent hands a big job to many workers – every task a cell on a live grid that fills in as they get through it, with retries, failures, cost and the time left

- Slug: `fan-out-grid`
- Section: Agents
- Public reference: https://www.affectui.com/components/fan-out-grid
- License of the reference: Pro public docs; source not used

## When to use

- An agent fans one job out to many workers – enriching leads, translating pages, labelling tickets, running evals – and you want to watch it fill in
- Batch runs with hundreds of tasks, where retries and failures matter more than any single step
- A live overview next to a run's log: how far it is, what it costs, how long is left

## When not to use

- A handful of agents and who started whom – use Agent Tree
- Where the time of one run goes, step by step – use Trace Waterfall
- Several agents side by side over time – use Agent Lanes

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `tasks` | `FanoutTask[]` | – | { id, label, status, worker?, start?, end?, cost?, attempts?, result?, error? } – one per task, in the order the cells should show |
| `status` | `"queued" \ | "running" \ | "retrying" \ |
| `start / end` | `number` | – | Per task, in ms from the start of the job – used for its duration and the time left |
| `attempts` | `number` | – | Per task – 2 and more show in its details |
| `job` | `string` | – | What the whole job does, next to the title – e.g. "Enrich 240 leads" |
| `workers` | `number` | – | How many workers run at once – the time left is worked out from it (defaults to the tasks running now) |
| `now` | `number` | `0` | The clock, in ms from the start of the job |
| `onRetry` | `(ids: string[]) => void` | – | Shows "Retry failed" while tasks have failed, and gets their ids |
| `onSelect` | `(task \ | null) => void` |  |
| `formatCost` | `(amount: number) => string` | `dollars` | Formats every cost |
| `title` | `string` | `"Fan-out"` | Heading of the bar |
| `icon` | `ReactNode` | – | A small mark before the title, e.g. the agent's logo |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Tab: Moves into the grid (one stop) and on to the counts on the tray and Retry
- ArrowLeft / ArrowRight / ArrowUp / ArrowDown: Walks the cells and shows each one's details; Home and End jump to the first and the last
- Enter / Space: Keeps the details open, or lets them go
- Esc: Lets go of the details

## Accessibility

- The grid is a single tab stop; the details of the cell you're on are its description
- The counts on the tray under the card are toggle buttons (aria-pressed) that show only one state
- The run's progress is announced politely in steps of ten percent, and once more when it's finished

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
