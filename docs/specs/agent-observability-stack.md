# Agent Observability Stack

What your agents are doing, one card at a time – handoffs, errors, subagents, context, health and spend, each strip opening into its own small live view

- Slug: `agent-observability-stack`
- Section: Agents
- Public reference: https://www.affectui.com/components/agent-observability-stack
- License of the reference: Pro public docs; source not used

## When to use

- A glance at what your agents are doing, in the space of one card – on a dashboard, a home screen or a landing page
- Several different signals that matter equally: a handoff, an error rate, limits, spend
- When each signal needs a small picture, not just a number

## When not to use

- Everything has to be in sight at once – use Agent Monitor or Agent Fleet
- Issues someone has to work through – use Agent Issue Stack
- One incident in detail, with a button to fix it – use Agent Incident Card

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `signals` | `AgentSignal[]` | – | { id, title, value?, view, facts?, agent?, time?, icon?, color? } – one card each, in this order |
| `signal.view` | `SignalView` | – | What the open card shows: "lanes", "trend", "crew", "blocks", "limits", "health", "columns" or "custom" |
| `signal.value` | `string` | – | The figure on the right, as it should read |
| `signal.facts` | `{ icon?, label }[]` | – | Up to three small facts at the foot; icon is "time", "handoff", "alert", "agents", "tokens" or "runs" |
| `signal.agent / time` | `SignalAgent \ | string` |  |
| `signal.color` | `SignalColor` | – | The tile's color while the card is open – every view brings its own |
| `autoPlay` | `boolean` | – | Go on to the next signal by itself – on by default |
| `interval` | `number` | – | How long each signal stays open in ms – 4800 by default, 2000 at least |
| `label` | `string` | – | What the stack is called for screen readers |
| `onChange` | `(signal, index) => void` | – | Another signal opened |
| `className` | `string` | – | An extra class on the root |

## Keyboard

- No keyboard table in the public docs.

## Accessibility

- One stop for Tab; the arrow keys go to the next and previous signal, Home and End to the first and last
- Going on by itself pauses while the pointer or the focus is on it, in a hidden tab and with reduced motion
- Title and figure are announced when you move by keyboard, never while it goes on by itself
- The charts are hidden from screen readers – title, value and facts should say what matters
- The windows on the charts need a pointer; they only add detail
- A focus ring shows only for the keyboard

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
