# Rate Limit Planner

Plan when your agents run so they stay under the API's rate limit – the day's load as a line chart, one row per run to drag; Spread out lowers the peak, overflow hatched red

- Slug: `rate-limit-planner`
- Section: Agents
- Public reference: https://www.affectui.com/components/rate-limit-planner
- License of the reference: Pro public docs; source not used

## When to use

- Scheduling agent runs, cron jobs or batch work against one API rate limit (tokens per minute)
- Showing why a run hit 429s – which runs overlap and when the day goes over
- An ops or settings page where people move their own jobs and see the peak change as they drag

## When not to use

- Live monitoring of every request – use a metrics chart; this plans a day
- Many separate limits at once (per model, per key) – one planner per limit
- More than about ten runs a day – the rows get long; group runs per agent first

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `runs` | `PlannedRun[]` | – | The runs, controlled – each with id, name, start (minutes after midnight) and peak tokens per minute; pair with onRunsChange |
| `defaultRuns` | `PlannedRun[]` | – | Starting runs when uncontrolled |
| `onRunsChange` | `(runs: PlannedRun[]) => void` | – | Called on every drag, Spread out, edit, add and remove |
| `limit` | `number` | – | The API's limit in tokens per minute |
| `buffer` | `number` | `0.8` | Share of the limit to stay under – above it the badge says Close to limit |
| `startHour` | `number` | `6` | Hour the 24-hour window starts at |
| `checkpoint` | `{ at: number; label: string }` | – | A fixed time to check against, e.g. a nightly batch – what's still running then is read out |
| `now` | `number` | – | The time now, in minutes after midnight – runs that already started stay put, Spread out and Add run only use the time after it |
| `actual` | `number[]` | – | Measured tokens per minute from the window's start up to now – drawn solid, the plan ahead dashed, and compared in the footer |
| `today` | `"weekdays" \ | "weekend"` | `"weekdays"` |
| `selected` | `string` | – | Id of the run shown in its color in the chart – controlled; pair with onSelectedChange |
| `onSelectedChange` | `(id: string) => void` | – | Called when a row or bar is picked |
| `title` | `string` | `"Rate limit"` | Heading of the card |
| `className` | `string` | – | Extra class on the card |
| `PlannedRun.rise` | `number` | `30` | Minutes until a run reaches its peak |
| `PlannedRun.halfLife` | `number` | `45` | Minutes until its load has halved again – the tail |
| `PlannedRun.days` | `"daily" \ | "weekdays" \ | "weekend"` |
| `PlannedRun.color` | `string` | – | Any CSS color – by default each run takes the next color of the design system's palette |

## Keyboard

- Tab: Moves through Spread out, each run's bar, its remove and edit buttons, Add run and the footer's Move to
- ← / →: On a bar: moves the run 15 minutes earlier or later
- Shift / ← / →: On a bar: moves it an hour (Page Up / Page Down too)
- Home / End: On a bar: the earliest start (now) or the latest that still fits the day
- Enter: On a bar or ⋯: opens the run's settings
- Delete: On a bar: removes the run – focus moves on to the next one
- Esc: Closes the settings and returns to ⋯; tabbing out closes them too

## Accessibility

- Every bar is a slider with the run's name, start and peak as its value text; runs that already started are marked as disabled
- The footer sentence is a polite live region and describes each bar – screen readers hear what a move did
- The settings window is a dialog; focus lands in the name field and returns to ⋯ when it closes
- The chart is decoration – everything in it is also in the badge, the rows and the footer

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
