# Agent Loop

A run of agents working in steps – Plan, Build, QA, Review, Security – as a row of cards, with every time the run went back drawn as a counted arc underneath

- Slug: `agent-loop`
- Section: Agents
- Public reference: https://www.affectui.com/components/agent-loop
- License of the reference: Pro public docs; source not used

## When to use

- Following a run where agents work in fixed steps – plan, build, test, review, ship – and loop back when a step fails
- Seeing at a glance how often a run went back and why – QA back to Build 2×
- Showing what a run produced – browser screenshots, build and scan logs – next to the step that made it

## When not to use

- One agent moving freely between states – use Agent State Machine
- How long each step took on a time axis – use Trace Waterfall
- Agents that branch into sub-agents – use Agent Tree

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `steps` | `LoopStep[]` | – | Every step in order – { id, label, status, agent?, model?, logo?, summary?, time?, tokens?, progress?, tools? } |
| `logo` | `ReactNode` | – | On a step: the model maker's logo before the model. On the root: a logo before the subtitle, e.g. GitHub for the repo |
| `tools` | `{ name, logo? }[]` | – | The tools a step works with – small overlapping tiles with their logos on its card, by name in its card |
| `status` | `"queued" \ | "running" \ | "done" \ |
| `progress` | `number` | – | 0–1 on the running step; left out, its bar sweeps |
| `agent` | `{ id?, name?, color? }` | – | The agent doing the step – its pixel mark comes from its id (by default the step's id), in its color; by default each step's agent gets its own from a quiet palette |
| `loops` | `LoopBack[]` | – | { from, to, count, label?, reasons?, id? } – the run going back from a later step to an earlier one (or the same one), drawn as an arc underneath with a count |
| `artifacts` | `LoopArtifact[]` | – | { id, title, kind: "screenshot" |
| `title / subtitle` | `string` | – | The header – "Agent loop" by default; the subtitle sits next to it in grey |
| `iteration` | `number` | – | Shown in the header – by default 1 + every time the run went back |
| `onSelect` | `({ step } \ | { loop } \ | { artifact } \ |
| `children` | `ReactNode` | – | A slot under the artifacts |
| `formatTime` | `(ms) => string` | – | Formats the times – 12s, 2m 05s by default |
| `className` | `string` | – | An extra class on the root |

## Keyboard

- Tab: Steps, then the loop counts, then the artifacts
- ← / →: The previous or next step (↑ ↓ when stacked)
- Home / End: The first or last step
- Enter / Space: Open the card of a step, a count or an artifact
- Esc: Close the card – focus goes back

## Accessibility

- Every step, count and artifact is a button with aria-expanded
- A step reads as its name, its place, its status, the model, what it did, time and tokens, and how often it ran
- A count reads as its trigger and the route – "checks failed: QA back to Build, 2 times"
- The run's state is announced as it changes – Running · Build, Done, Failed
- A card opened with the keyboard takes focus; Esc closes it from anywhere and focus goes back
- The lines, arcs and the light are decoration and hidden from screen readers
- A focus ring shows only for the keyboard

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
