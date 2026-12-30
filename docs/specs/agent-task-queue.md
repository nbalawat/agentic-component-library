# Agent Task Queue

The jobs waiting for one agent as a stack of cards – what it is on, what comes next and how long each takes, opening into a list you can reorder

- Slug: `agent-task-queue`
- Section: Agents
- Public reference: https://www.affectui.com/components/agent-task-queue
- License of the reference: Pro public docs; source not used

## When to use

- One agent that works through jobs one at a time – a support agent, an inbox agent, a research assistant – and you want to see what it is on and what comes next
- A sidebar, a dashboard corner or a chat panel where the queue should take little room at rest and open when someone wants the details
- Letting people steer the order: move a job up to run next or take it out before the agent gets to it

## When not to use

- Many workers pulling from one backlog, with throughput and failures – use Agent Queue
- Jobs waiting for a person to approve – use Approval Gates
- Issues your agents found or are working on, shown one at a time – use Agent Issue Stack

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `jobs` | `QueueJob[]` | – | { id, title, text?, icon?, eta?, tools? } – in order, the one the agent is on first |
| `agent` | `{ id?, name, color? }` | – | The agent in the head – its pixel mark comes from the id (or the name), in its color; blue by default |
| `progress` | `number` | – | How far the front job is, 0 to 1 – fills the ring; at 1 it turns into a check. 0 by default |
| `elapsed` | `number` | – | How long the front job has run, in seconds – shown next to the clock |
| `done` | `number` | – | Jobs done today, in the footer – the digits roll when it changes |
| `open / defaultOpen` | `boolean` | – | Shown as a list instead of a stack – controlled or uncontrolled |
| `onOpenChange` | `(open) => void` | – | Show all or Stack was clicked, or the stack itself |
| `onJobsChange` | `(jobs) => void` | – | The new order after Run next or Remove – without it the list is read-only |
| `onHoldChange` | `(held) => void` | – | True while someone points at the open list – hold the queue then; the footer reads "Paused while you look" |
| `text` | `string` | – | What the job is about – two lines, the rest ends in … |
| `icon` | `ReactNode` | – | A small glyph for the kind of job, drawn in currentColor – shown before the title while it waits |
| `eta / tools` | `number / number` | – | How long it takes in seconds, and how many tool calls – with a clock and a wrench in the card's foot |
| `label` | `string` | – | The name screen readers give the queue – "Queue" by default |
| `className` | `string` | – | An extra class on the root |

## Keyboard

- No keyboard table in the public docs.

## Accessibility

- A section named by the agent, with the jobs as an ordered list – in the stack only the front card is read, the rest is hidden until it opens
- Show all is a button with aria-expanded pointing at the list
- A polite live region says which job the agent is on and when it is done; the counts have their full wording for screen readers
- Run next and Remove are labelled with the job's title ("Remove Update a shipping address"); they show on hover and on keyboard focus, and always on touch
- Times and tool calls have a title with the full wording; a focus ring shows only for the keyboard

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
