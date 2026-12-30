# Run Transit

An agent carrying a job from one place to another like a flight on its way – where it comes from, where it goes, the time left and a bar its pixel mark rides on

- Slug: `run-transit`
- Section: Agents
- Public reference: https://www.affectui.com/components/run-transit
- License of the reference: Pro public docs; source not used

## When to use

- An agent moves something from one place to another – a migration, a sync, an import, a deploy – and people want to see how far it is and when it lands
- A dashboard tile for one long-running job, next to other agent tiles

## When not to use

- Many tasks at once – use Fan-out Grid
- Where the time of one run goes, step by step – use Trace Waterfall
- A task travelling through several agents – use Handoff Relay

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `from / to` | `{ code: string; label?: string }` | – | Where the job comes from and where it goes – a large name and a muted line under it |
| `progress` | `number` | – | How far it is, 0 to 1 |
| `eta` | `number` | – | Time left in ms – shown in the pill while it runs |
| `took` | `number` | – | How long it took in ms – shown in the pill once it's done |
| `status` | `"running" \ | "paused" \ | "done" \ |
| `agent` | `{ id: string; name: string }` | – | The agent doing it – its id picks the pixel mark that rides at the head of the bar |
| `title` | `string` | `"Run Transit"` | Heading on the frame |
| `icon` | `ReactNode` | – | A small mark before the title – defaults to a route, in cyan |
| `actionLabel / onAction` | `string / () => void` | `"Open"` | The button on the top right – it shows when onAction is given |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Tab: Moves to Open

## Accessibility

- The bar is a progressbar with its percentage; its label says who carries what where and how long is left
- Open is a plain button with a visible focus ring

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
