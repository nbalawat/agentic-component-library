# Agent Metro Map

A multi-agent run drawn as a metro map – every agent a line, every step a station, lines meeting at an interchange where work is handed over, a train riding each one

- Slug: `agent-metro-map`
- Section: Agents
- Public reference: https://www.affectui.com/components/agent-metro-map
- License of the reference: Pro public docs; source not used

## When to use

- Showing a run where several agents work at once – who's where, where their work meets, what's still ahead
- A release, a launch or an onboarding as a route people read at a glance, like a metro map
- Runs with a stop where a person has to approve, right on the map

## When not to use

- One agent's states and how often it moved between them – use Agent State Machine
- Who does what when, lane by lane – use Handoff Swimlanes
- Every message and tool call in order – use Agent Sequence

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `stations` | `MetroStation[]` | – | { id, label, col, row, labelSide?, status?, detail?, tools?, duration? } – col and row place it on the map's grid |
| `labelSide` | `"below" \ | "above" \ | "left" \ |
| `status (station)` | `"waiting" \ | "failed"` |  |
| `lines` | `MetroLine[]` | – | { id, name, stations, at?, status?, color?, model?, logo? } – one per agent, its stations in order |
| `at` | `string` | – | The station its train is at – the stretch behind is the full color, the stretch ahead see-through |
| `status (line)` | `"running" \ | "done" \ | "idle"` |
| `color / model / logo` | `string / string / ReactNode` | – | The line's color – the first is blue, then a palette – and the model with its maker's logo, in the legend and the line's card |
| `onApprove / onReject` | `(station) => void` | – | Show Approve and Reject in the card of a waiting station – the card closes after either |
| `onSelect` | `({ station } \ | { line } \ | null) => void` |
| `title / className` | `string` | – | The heading and the section's accessible name, and an extra class on the root |

## Keyboard

- No keyboard table in the public docs.

## Accessibility

- Every station and every line in the legend is a button with aria-expanded – Enter or Space opens its card
- A station reads as its name, whether it's an interchange, its lines and its state – "Review – interchange, Planner and Coder lines, a train is here"
- A line reads as its agent, its model, where its train is and how far it has come – "Coder line, GPT-5.5 Codex – at Tests, 3 of 5 stations"
- A card opened with the keyboard takes focus – on a waiting station straight to Approve; Esc closes it from anywhere and focus goes back
- The lines, the trains and the light are decoration and hidden from screen readers – each line's card lists its stations
- A focus ring shows only for the keyboard
- The classic style has a rounder card with a hairline border, pill-shaped line chips, tags and buttons and firmer type – the same behavior as the clean one

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
