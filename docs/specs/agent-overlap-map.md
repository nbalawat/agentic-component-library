# Agent Overlap Map

Where the work of people's AI agents collides – every agent a chip, every open conflict a badge with a curve to each agent involved, ranked by how urgent it is

- Slug: `agent-overlap-map`
- Section: Agents
- Public reference: https://www.affectui.com/components/agent-overlap-map
- License of the reference: Pro public docs; source not used

## When to use

- Showing where the AI agents of several people collide – the same files, contradicting changes, the same work done twice
- A team or workspace overview that says at a glance what needs a decision now and what is only a heads-up
- Letting people open one conflict or one agent and see everything it's tangled up in

## When not to use

- Several people or agents editing one document live – use Agent Cursors
- One agent handing work over to another – use Agent Handoff
- Every agent's status in a fleet, without the conflicts between them – use Agent Fleet

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `people` | `OverlapPerson[]` | – | Everyone on the team – { id, name, note? }; the note is what they work on, shown in their agent's card. People in no conflict are listed as in sync |
| `conflicts` | `OverlapConflict[]` | – | The open conflicts – { id, label, title, severity, sides }; label is the short badge, title the full sentence |
| `severity` | `"high" \ | "medium" \ | "low"` |
| `sides` | `{ personId, agentName, harness? }[]` | – | Whose agent is involved – each person and agent name becomes one agent on the map, so someone working with two agents shows twice |
| `harnesses` | `Record<string, { name?, logo? }>` | – | The company logo per harness key, shown before the agent's name – an agent without one shows just its name |
| `selectedConflictId` | `string \ | null` |  |
| `selectedPersonId` | `string \ | null` |  |
| `highlightedConflictId` | `string \ | null` |  |
| `onSelectConflict / onSelectPerson / onHighlightConflict` | `(id: string \ | null) => void` |  |
| `height` | `number` | – | Smallest height of the map in px – it grows with the number of agents and conflicts |
| `title` | `string` | – | The heading – "Agent overlaps" – and the section's accessible name |
| `className` | `string` | – | Extra class on the root – set the color variables on it |

## Keyboard

- No keyboard table in the public docs.

## Accessibility

- Every agent and every conflict is a button with aria-expanded – Enter or Space opens its card
- An agent's name reads as "Priya Nair’s Claude Code, 3 overlaps", a conflict's as its label and full sentence
- Esc closes the card and puts focus back on what opened it; a click anywhere else closes it too
- Focus lights a conflict the same way pointing does
- The curves and the pixel marks are decoration and hidden from screen readers
- Severity is never color alone – every badge has its word, the legend and the card spell it out
- A focus ring shows only for the keyboard
- The classic style has a rounder card with a hairline border, pill agents and badges and firmer type – the same behavior as the clean one

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
