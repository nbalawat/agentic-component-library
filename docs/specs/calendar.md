# Calendar

Your meetings by day, week, month or year like a desktop calendar – soft tinted cards with the people and a join link, a line for now and a side panel for the day

- Slug: `calendar`
- Section: Data display
- Public reference: https://www.affectui.com/components/calendar
- License of the reference: Pro public docs; source not used

## When to use

- Showing meetings and bookings by day, week, month or year, like a desktop calendar
- Letting people see who is in a meeting and join it straight from the calendar
- A day at a glance with the picked meeting's details next to it

## When not to use

- Agent work over weeks and months as lanes – use Agent Roadmap
- Agent tasks fitted into a week of usage-limited sessions – use Scheduled Runs
- Picking a single date in a form – use Date Picker

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `events` | `CalendarEvent[]` | – | { id, title, start, end, tone?, people?, link? } – start and end as YYYY-MM-DDTHH:mm |
| `tone` | `"blue" \ | "orange" \ | "teal" \ |
| `people` | `{ name: string; avatar?: string }[]` | – | Who is in it – avatars on the card (initials without a picture), the full list in the day view's side panel |
| `link` | `{ label?: string; href: string; icon?: ReactNode }` | – | The join link at the bottom of the card – reads Join where the card is narrow |
| `date / onDateChange` | `string / (date: string) => void` | – | The day shown – today when left out; ‹, › and Today move it by a day, week, month or year |
| `view / onViewChange` | `"day" \ | "week" \ | "month" \ |
| `days` | `5 \ | 7` |  |
| `startHour / endHour` | `number` | – | The hours on the grid – 8 to 18 when left out; meetings outside are cut to them |
| `today` | `string` | – | Where the pink line for now is – the real today when left out |
| `onEventClick` | `(event: CalendarEvent) => void` | – | A click on a meeting's title – makes titles buttons in the week view too |
| `bar` | `boolean` | `true` | The bar with the range, the views, ‹ › and Today – turn it off when your page has its own; ‹ › then sit in the corner of the grid |
| `className` | `string` | – | An extra class on the root |

## Keyboard

- Tab: Through the views, ‹ Today ›, then the meetings, days and join links
- Enter / Space: Pick a view, open a day or month, or show a meeting in the side panel

## Accessibility

- The views are a radio group; Today is disabled while you're on today
- Every day in the month and year views is a button whose label says the date and how many meetings it has
- Titles are read as text, never as HTML; names keep their own direction
- A focus ring shows only for the keyboard

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
