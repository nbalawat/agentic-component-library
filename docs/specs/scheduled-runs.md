# Scheduled Runs

Agent tasks sorted into a week of sessions – each session has a usage limit, small tasks fill the gaps and big ones are split across sessions

- Slug: `scheduled-runs`
- Section: Agents
- Public reference: https://www.affectui.com/components/scheduled-runs
- License of the reference: Pro public docs; source not used

## When to use

- Agents that run against a usage limit per session – coding agents, API quotas, rate-limited tools – and a week of work to fit in
- Showing people where their queued tasks will run before they run, and which ones need more than one session
- A backlog that gets sorted into a calendar automatically, next to runs that were booked by hand

## When not to use

- Tasks handed from agent to agent – use Agent Handoff
- A queue that runs as soon as a worker is free, with no sessions – use Agent Queue
- What a single run costs in time and money – use Trace Waterfall

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `tasks` | `ScheduledTask[]` | – | { id, title, usage, agent?, detail?, logo?, at? } – booked tasks have at: { day, session }; the rest wait in the stack and are sorted in, in this order |
| `usage` | `number` | – | Per task – what it takes out of one session's limit, in percent; over the limit it's split across sessions |
| `days` | `(string \ | { name, date? })[]` | `Mon–Wed` |
| `sessions` | `string[]` | `["07:00", "12:00", "17:00"]` | Row heads – when each session starts |
| `now` | `{ day, session }` | `{ day: 0, session: 0 }` | The session running now – earlier ones are dimmed and take no new tasks; a red line marks where it starts |
| `limit` | `number` | `100` | What one session can take, in the unit of usage |
| `minPiece` | `number` | `15` | A split task never leaves a piece smaller than this in a session |
| `agents` | `{ name, logo? }[]` | `every task's agent` | The agents in the head as small overlapping logos – picking one fans them out, slides its name out and fades the other agents' tasks back |
| `defaultMode` | `"auto" \ | "manual"` | `"auto"` |
| `autoRun` | `boolean \ | number` | `false` |
| `loop` | `boolean` | `false` | Clears the week and sorts in again, over and over – for demos |
| `title / note` | `string` | `"This week"` | Heading, and a quiet note next to it – e.g. "5-hour sessions" |
| `onScheduled` | `(parts: ScheduledPart[]) => void` | – | Every piece in the week once the stack is sorted in – { task, day, session, usage, part, parts } |
| `onPlace` | `(task: ScheduledTask, parts: ScheduledPart[]) => void` | – | A task was dragged from the stack into a session – with the pieces it was split into |
| `onMove` | `(part: ScheduledPart, to: { day, session }) => void` | – | A card was dragged to another session – save it |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Tab: Moves through the cards – the stack first, then the sessions day by day
- Enter: Opens or closes the focused card's details
- Space: Picks the focused card up to move it – and drops it where it is aimed
- ArrowLeft / ArrowRight: While holding a card: the session a day earlier or later
- ArrowUp / ArrowDown: While holding a card: the session before or after on the same day
- Escape: Puts a held card back (with the mouse too); closes the details
- ArrowLeft / ArrowRight: On Auto / Manual: switches between them

## Accessibility

- Every card is a focusable button with a visible focus ring; its hint says what Enter and Space do – past cards say they can't move
- Moving by keyboard is announced in a polite live region: what was picked up, each session it's aimed at and whether it has room – or why not – and where it landed
- After a drop, focus moves to the card in its new session; Escape returns it to the card it came from
- The week is a grid with day and session heads; Auto / Manual is a radio group you switch with the arrows
- The button-like agent logos are toggle buttons named after their agent

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
