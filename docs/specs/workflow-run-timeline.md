# Workflow Run Timeline

The runs of an automation on a time axis – each run a track with its phases as colored segments, a now line, and the approvals still waiting on a person

- Slug: `workflow-run-timeline`
- Section: Agents
- Public reference: https://www.affectui.com/components/workflow-run-timeline
- License of the reference: Pro public docs; source not used

## When to use

- People need to see the runs of an automation over hours or days – where each one is, what it waits on, which ones broke
- Outreach sequences, lead routing, onboarding flows, approvals and other workflows that mix integrations, AI agents and people

## When not to use

- When people build or edit the workflow itself – use Flow Builder
- When one run takes seconds and the spans inside it matter – use Trace Waterfall
- When agent tasks are planned into fixed sessions – use Scheduled Runs

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `runs` | `WorkflowRun[]` | – | The runs, one per row – each with a label, an optional subject and its phases; scheduled runs are drawn faded at their planned time. until is when a run is planned to be finished, e.g. its follow-up date: its track runs on to it past now |
| `title` | `string` | `"Runs"` | On the tray above the timeline, next to a short summary – how many runs, how many need you or failed, what's coming |
| `from` | `number \ | Date` |  |
| `to` | `number \ | Date` |  |
| `now` | `number` | – | A clock you control – without it the now line follows real time |
| `labels` | `Partial<Record<PhaseKind, string>>` | – | Your own names for the kinds in the legend: trigger, lookup, agent, approval, action, wait, record |
| `onShift` | `(dir: -1 \ | 1) => void` |  |
| `onOpen` | `(id: string) => void` | – | Called when a run's track is clicked or picked with Enter |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Tab: Moves from run to run – a focused run shades its span on the axis and opens its card
- Enter / Space: Opens the run (onOpen)

## Accessibility

- Runs are a list of buttons; each one reads its label, subject, status and times, e.g. “Run #1283, Vela Freight – Needs you, 05:30 to now”
- The card of the focused run is a tooltip tied to it (aria-describedby), with every phase and how long it took
- Status is written out (“Needs you”, “Failed”), not only drawn as a color
- The pulsing heads and the twinkling agent mark stop with reduced motion

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
