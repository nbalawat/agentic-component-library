# Agent Roadmap

What your agents work on over the coming weeks and months, as lanes on a calendar – progress in each bar and how much later work will land than planned

- Slug: `agent-roadmap`
- Section: Agents
- Public reference: https://www.affectui.com/components/agent-roadmap
- License of the reference: Pro public docs; source not used

## When to use

- Showing what your agents work on over the coming weeks and months – long migrations, backfills, translations, reviews
- Seeing at a glance which work will land late and by how much, and which waits on you
- Planning work that depends on other work – thin lines show what waits on what

## When not to use

- One run's steps against the plan, minute by minute – use Plan vs Actual
- Agent tasks fitted into a week of usage-limited sessions – use Scheduled Runs
- The steps of a single trace with their timings – use Trace Waterfall

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | – | On the gray tray above the calendar, with a short summary of how many lanes run late or need you – "Roadmap" when left out |
| `lanes` | `RoadmapLane[]` | – | { id, name, agent, start, target, progress, projected?, progressLabel?, history?, health?, status?, working?, needs?, after?, milestones?, icon? } – one lane per piece of work, top to bottom |
| `agent` | `{ id: string; name: string; color?: string }` | – | The agent that carries a lane – its pixel mark is drawn from its id, in its color |
| `start / target / projected` | `string` | – | Dates as YYYY-MM-DD; a projected date after the target draws the pink dashed tail |
| `progress` | `number` | – | How much is done, 0 to 1 – the fill in the bar and the percentage in the card |
| `history` | `number[]` | – | How much was done at the end of each week since start, 0 to 1 – with two or more, the card shows a small chart of the pace and where it lands |
| `health` | `"on-track" \ | "at-risk" \ | "off-track" \ |
| `after` | `string \ | string[]` |  |
| `from / to` | `string` | – | The first and last day shown – a week around all lanes when left out |
| `today` | `string` | – | Where the blue line is – the real today when left out |
| `grid` | `number` | – | In a day view, a faint dashed line every this many days – none right next to a month line. Off when left out |
| `onAction` | `(lane: RoadmapLane) => void` | – | The button next to what needs you, in a lane's card |
| `onOpen` | `(lane: RoadmapLane) => void` | – | A click on a lane – it also opens the lane's card |
| `className` | `string` | – | An extra class on the root |

## Keyboard

- Tab: Into the lanes, then the button in an open card
- ↑ / ↓: The lane above or below – an open card follows
- Home / End: The first or last lane
- Enter / Space: Open the lane's card, or close it
- Esc: Close the card

## Accessibility

- Every lane is a button; its label says its name, how it's going, how much is done, the agent, the target and how late it will be
- Focusing a lane scrolls its start into view; Enter opens its card, Esc closes it and returns focus to the lane
- A focus ring shows only for the keyboard
- Time reads left to right in any page; names keep their own direction

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
