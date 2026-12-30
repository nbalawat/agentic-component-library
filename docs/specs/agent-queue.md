# Agent Queue

The work waiting for your agents, and how fast it moves – jobs glide into worker slots and land in Done or Failed, while a depth chart shows the backlog build up and drain

- Slug: `agent-queue`
- Section: Agents
- Public reference: https://www.affectui.com/components/agent-queue
- License of the reference: Pro public docs; source not used

## When to use

- A job queue in an agent product – how many tasks wait, which worker runs what, and how fast the backlog moves
- Watching backpressure live: a provider rate-limits, the workers pause, the queue builds up and drains again
- An ops view next to your agents where people can pause the queue, add or remove workers, or move a job to the front

## When not to use

- Several agents side by side over time – use Agent Lanes
- Handing work to a specific agent by hand – use Delegate Board
- A list of background tasks with their results – use Agent Inbox
- Where the time and money of one run go – use Trace Waterfall

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `jobs` | `QueueJob[]` | – | { id, name, kind, status, enqueuedAt, priority?, startedAt?, endedAt?, worker?, progress?, estimate?, attempt?, maxAttempts?, detail?, icon?, error? } – waiting, running and recently finished jobs |
| `kind` | `"llm" \ | "tool" \ | "agent" \ |
| `status` | `"queued" \ | "running" \ | "done" \ |
| `priority` | `"high" \ | "normal" \ | "low"` |
| `progress / estimate` | `number` | – | Per job – 0–1 while it runs, or the expected run time in ms to estimate it |
| `workers` | `QueueWorker[]` | – | { id, name, detail?, icon? } – the slots; their number is the concurrency |
| `now` | `number` | – | The clock, on the same scale as the job times – without it, the component keeps its own (Date.now) |
| `rateLimits` | `{ from, until, label? }[]` | – | Stretches when the provider rate-limits – while one is active the running jobs pause in amber with a countdown |
| `paused / onPausedChange` | `boolean / (paused) => void` | – | The queue is paused; the handler shows a Pause/Resume button |
| `onConcurrencyChange` | `(workers: number) => void` | – | Shows a – N + stepper for the number of workers |
| `minConcurrency / maxConcurrency` | `number` | `1 / 8` | The stepper's range |
| `backpressure` | `number` | – | A depth that means trouble – a dashed line on the chart; above it Waiting turns amber |
| `window` | `number` | `120000` | How far back the depth chart looks, in ms |
| `totals` | `{ done?, failed? }` | – | Counts since the start, when jobs only holds the recent ones |
| `openId / defaultOpenId` | `string \ | null` | `null` |
| `onOpenChange` | `(id: string \ | null, job?: QueueJob) => void` |  |
| `onPromote / onCancel` | `(job: QueueJob) => void` | – | Show "Move to front" and "Cancel" in a pinned card |
| `title / name` | `string` | `"Queue"` | Heading, and the queue's name muted next to it |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Tab: Moves into the jobs (one job is in the tab order), then to the card's buttons
- ArrowUp / ArrowDown / ArrowLeft / ArrowRight: Walks through the running jobs, slot by slot, then the queue from the front; Home and End jump to the ends
- Enter / Space: Pins or closes the focused job's card
- Esc: Closes the card

## Accessibility

- Every job is a real button, labelled with its name, kind, how long it waited or ran, its place in line, priority and attempt
- Roving focus – only one job is in the tab order, so the flow is a single stop
- The pinned card is a dialog with a close button; Esc closes it and returns focus to the job
- Rate limits, their end, failures, retries and crossing the backpressure line are announced in a polite live region
- The chart is an image with a text summary: how many wait now, the peak, the average and the rate-limited stretches
- Pause is a toggle button with aria-pressed; the stepper's buttons say what they do and the count is announced

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
