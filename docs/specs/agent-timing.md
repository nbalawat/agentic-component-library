# Agent Timing

An agent run as a timing diagram – a signal line per agent that steps up when it thinks or calls a tool, with hand-offs drawn straight between rows

- Slug: `agent-timing`
- Section: Agents
- Public reference: https://www.affectui.com/components/agent-timing
- License of the reference: Pro public docs; source not used

## When to use

- An agent run where it matters when each agent worked, how long, and where it waited
- Finding where a run loses time – long tool calls, agents sitting idle, the run waiting on you
- A live view of a multi-agent run next to its chat or log

## When not to use

- Who said what to whom, in order – use Agent Sequence
- Spans of one trace with their nesting – use Trace Waterfall
- Agents working side by side on separate tasks – use Agent Lanes

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `participants` | `TimingParticipant[]` | – | The rows – { id, name, kind?, color? }. person is the full pixel mark in ink; agents their own mark, the first blue, the others the palette |
| `segments` | `TimingSegment[]` | – | What each one did – { who, state, start, end?, label?, id? } in seconds from the start. thinking is a low step, tool a high one with its name, waiting a dashed amber step. No end: it still runs and reaches to now |
| `handoffs` | `TimingHandoff[]` | – | Hand-offs – { from, to, at, label?, id? }. A thin arrow from one row to the other, drawn in as now passes it |
| `now` | `number` | – | Seconds since the run started – the now line; steps without an end grow to it. Leave it out for a finished run |
| `duration` | `number` | – | Seconds the axis shows – by default the run's length with a little room |
| `title` | `string` | – | The run's name in the bar |
| `className` | `string` | – | Extra class on the root – set the color variables on it, e.g. --ui-atg-gutter |

## Keyboard

- Tab: One stop for the diagram
- ← / →: The step before or after in the same row – each shows its card
- ↑ / ↓: The nearest step in the row above or below
- Home / End: The row's first or last step
- Esc: Hides the card

## Accessibility

- Steps and hand-offs are a list; each reads who, what, when and how long – "Coder, tool call, edit_file, from 0:17 for 5.5s"
- Waiting on you shows as words in the bar, not only as amber
- Every step names itself inside when there is room – the tool, what it thinks about, "Waiting on you"
- Focus rings show for the keyboard only (:focus-visible)

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
