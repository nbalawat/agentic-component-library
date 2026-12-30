# Agent Findings

A swarm of agents checking something – one calm row per agent with its progress, and their findings sliding into a short feed as they're found

- Slug: `agent-findings`
- Section: Agents
- Public reference: https://www.affectui.com/components/agent-findings
- License of the reference: Pro public docs; source not used

## When to use

- Several agents check, audit or verify something in parallel and people want to follow along without drowning in detail
- Security reviews, code audits, test runs, data checks – anything that turns up findings as it goes

## When not to use

- When it matters who started whom – use Agent Tree
- When the timeline matters – use Agent Lanes or Trace Waterfall

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `agents` | `FindingAgent[]` | – | One row each: name, current step, checks done of total; status defaults to running until done reaches total |
| `findings` | `Finding[]` | – | What the agents found, with severity, where and when – the newest come first in the feed |
| `title` | `string` | `"Verification"` | Heading in the bar |
| `rows` | `number` | `4` | How many findings the feed shows at most – it grows to that height as they come in |
| `now` | `number` | – | A clock you control for the “2m” times – without it they follow real time |
| `onOpen` | `(finding: Finding) => void` | – | A finding was clicked |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Tab: Moves through the agents and the findings in the feed
- Enter / Space: On an agent: shows only its findings (again: all); on a finding: opens it

## Accessibility

- The feed is a polite live region – new findings are announced as they arrive
- Every severity has a text label for screen readers, not just a color
- Agents are toggle buttons (aria-pressed) for the filter

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
