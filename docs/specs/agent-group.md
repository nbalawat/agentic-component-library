# Agent Group

A lead agent and its subagents as a small pill of logos that unfolds into the group – what each one was handed, who is at work and the last message between them

- Slug: `agent-group`
- Section: Agents
- Public reference: https://www.affectui.com/components/agent-group
- License of the reference: Pro public docs; source not used

## When to use

- A lead agent that splits a job and hands the parts to subagents – shown as a small pill of logos in a header, a list or a side panel
- Watching a group of agents work through a job live: who got which task, who is at it right now, who has reported back
- When the group should stay out of the way until someone wants it: one click unfolds the lead, its subagents and the last message between them

## When not to use

- A deep tree of agents and sub-agents with their tools and context – use Agent Crew or Agent Org Chart
- Every message agents send each other, in order – use Agent Mailroom or Handoff Relay
- One task worked through step by step – use Agent Task Card

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | – | What the group works on – the open card's heading |
| `lead` | `GroupAgent` | – | The agent that leads and hands the work out – first in the pill, on top of the open card |
| `agents` | `GroupAgent[]` | – | { id, name, logo?, color?, task?, state? } – the subagents, one row each on the line from the lead |
| `task` | `string` | – | What the lead handed this subagent – shimmers while it works |
| `state` | `"queued" \ | "working" \ | "done"` |
| `logo / color` | `ReactNode / string` | – | The agent's logo in a circle – white, dark in dark mode; without it its pixel mark, in color if given |
| `message` | `{ from, to, text }` | – | The last message between them – a handoff from the lead or a subagent reporting back; it blurs in when it changes. An id outside the group (a person, a tool) shows as written |
| `max` | `number` | – | Logos in the folded pill before "+N", the lead's included – 4 by default (2–6) |
| `open / defaultOpen` | `boolean` | – | Shown open – controlled or uncontrolled |
| `onOpenChange` | `(open) => void` | – | The group was opened or folded – by the pill, ✕, a click on the card or Escape |
| `className` | `string` | – | An extra class on the root |

## Keyboard

- No keyboard table in the public docs.

## Accessibility

- The folded pill is one button with aria-expanded; its name says the job, who leads how many subagents, how many are at work and done, and "Show the group"
- Open, the card is a group named by its title; ✕ folds it and so does Escape anywhere inside – focus moves to ✕ on opening and back to the pill on folding
- Each subagent reads out its name, its state and its task; the logos and status icons are hidden from screen readers
- The message reads "Last message, from Grok to Claude: …"; the full text is its tooltip when it ends in …
- ✕ has a 44px touch target, larger than the 28px it shows
- The state is never color alone – queued, at work and done each have their own icon; a focus ring shows only for the keyboard

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
