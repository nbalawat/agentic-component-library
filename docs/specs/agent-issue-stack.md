# Agent Issue Stack

Issues your agents found or are working on, one card at a time – kind, pull request, priority, users touched and the agent on it, as a stack or a cycling strip

- Slug: `agent-issue-stack`
- Section: Agents
- Public reference: https://www.affectui.com/components/agent-issue-stack
- License of the reference: Pro public docs; source not used

## When to use

- A small spot that shows what your agents are on right now – one issue at a time, going on by itself
- A dashboard corner, a sidebar or a landing page where a full list would be too much and a single card says enough
- Work of any kind side by side – fixes, features, upgrades, docs – each with its pull request or branch, priority and the agent on it

## When not to use

- Going through every issue, sorting or filtering them – use Agent Inbox or a list
- Issues waiting for a person to approve or reject – use Approval Gates
- What an agent did step by step – use Agent Sequence or Trace Waterfall

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `issues` | `AgentIssue[]` | – | { id, title, text?, icon?, color?, ref?, time?, priority?, users?, diff?, owner? } – in the order they come up |
| `variant` | `"stack" \ | "cycle"` |  |
| `autoPlay` | `boolean` | – | Goes on to the next issue by itself – on by default; hover, focus, a hidden tab and reduced motion pause it |
| `interval` | `number` | – | How long each issue stays in front, in ms – 3200 by default, never under 1200 |
| `label` | `string` | – | The name screen readers give the carousel – "Issues" by default |
| `onChange` | `(issue, index) => void` | – | The issue in front changed – by itself or by the user |
| `icon / color` | `ReactNode / string` | – | A small glyph for the kind of work and the tint of its tile – the icon's own color works best |
| `ref` | `{ kind: "pr" \ | "merged" \ | "branch"; label: string }` |
| `priority` | `"urgent" \ | "high" \ | "medium" \ |
| `users / diff` | `number / { add, del }` | – | How many users it touches, or the size of the change – big numbers shorten to 12.4K |
| `owner` | `{ id, name, color?, working? }` | – | The agent on it – its pixel mark comes from the id, in its color; working makes it twinkle and reads "Name is on it" |
| `className` | `string` | – | An extra class on the root |

## Keyboard

- No keyboard table in the public docs.

## Accessibility

- A carousel region with its label; each card is a slide that reads "2 of 6: Add CSV export to the billing page"
- One tab stop: the arrows go to the next and previous issue, Home and End to the first and last
- Focus or hover pauses it, so nothing moves away while someone reads; the new issue is announced only while it's paused
- The stack's buttons are labelled Previous issue and Next issue; a focus ring shows only for the keyboard
- Priority, users and the change size have text next to their icons and a title with the full wording

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
