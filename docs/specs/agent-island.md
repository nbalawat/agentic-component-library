# Agent Island

What an agent is doing right now as a small pill that changes shape with every step and opens into a panel with the last steps, Pause and Stop

- Slug: `agent-island`
- Section: Agents
- Public reference: https://www.affectui.com/components/agent-island
- License of the reference: Pro public docs; source not used

## When to use

- An agent that works on its own in the background – a coding agent, a browser agent, a research run – and you want one glance to say what it is doing right now
- The top of an app, a toolbar or a chat header, where it should take the room of a small pill and open only when someone wants the details
- Letting people pause or stop a run from wherever they are

## When not to use

- The full history of a run with every tool call – use Agent Activity Log or Trace Waterfall
- Several agents at once – use Agent Fleet or Running Now
- A run that waits for a person's yes before it goes on – use Approval Card or Permission Request

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `steps` | `IslandStep[]` | – | { id, kind?, label, detail? } – the steps so far in order; the last one is the step the agent is on |
| `kind` | `"think" \ | "search" \ | "read" \ |
| `label / detail` | `string / string` | – | What the agent does ("Reading session.ts"), and a short fact on the right in the panel ("212 lines", "+12 −4") |
| `agent` | `{ id?, name, color? }` | – | The agent – its pixel mark comes from the id (or the name), in its color; blue by default |
| `status` | `"idle" \ | "working" \ | "paused" \ |
| `progress` | `number` | – | How far the run is, 0 to 1 – fills the ring; without it the ring spins |
| `elapsed` | `number` | – | How long the run has taken, in seconds – shown as 0:42 next to the ring |
| `summary` | `string` | – | What the pill says once the run is done – "Done" by default |
| `open / defaultOpen` | `boolean` | – | Shown as the panel instead of the pill – controlled or uncontrolled |
| `onOpenChange` | `(open) => void` | – | The pill or the panel's head was clicked, Escape was pressed or someone clicked outside |
| `onPauseChange` | `(paused) => void` | – | true for Pause, false for Resume – without it there is no Pause button |
| `onStop` | `() => void` | – | Stop was clicked – without it there is no Stop button |
| `label` | `string` | – | The word screen readers put before the agent's name – "Agent" by default |
| `className` | `string` | – | An extra class on the root |

## Keyboard

- No keyboard table in the public docs.

## Accessibility

- The pill is a button with aria-expanded; its name says the agent, what it is doing and "Show details"
- In the panel the head is the button that closes it again; Escape and a click outside close it too, and focus goes back to the pill
- A polite live region says each new step and when the run is done
- Pause, Resume and Stop are plain buttons with their words; a focus ring shows only for the keyboard
- Colors only add to the glyphs and words – the state is always in text as well

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
