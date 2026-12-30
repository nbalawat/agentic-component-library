# Blocked on You

Where your agents waited on you today – lanes of their work with every wait for your approval as a pink stretch that grows until you answer

- Slug: `blocked-on-you`
- Section: Agents
- Public reference: https://www.affectui.com/components/blocked-on-you
- License of the reference: Pro public docs; source not used

## When to use

- Agents that stop for a person – approvals, reviews, answers – and you want to see how much of their day went to waiting on you
- A team view of human-in-the-loop work: who is blocked right now, for how long, and on what
- Daily or weekly reviews of where approvals slowed the agents down, to decide what to let them do on their own

## When not to use

- A live view of what each agent is doing right now, waits included – use Agent Lanes
- One approval to answer in place, without the timeline – use Approval Card or Approval Gates
- A plan of the coming weeks – use Agent Roadmap

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `agents` | `BlockedAgent[]` | – | { id, name, color? } – one lane each; without a color they take blue, purple, teal, orange, slate and green in turn – pink stays for the waits |
| `spans` | `BlockedSpan[]` | – | { id, agent, kind: "work" |
| `onResolve` | `(span) => void` | – | Called with an open wait when you approve it – set its end to close it. Without it the opened card shows no buttons |
| `now` | `number \ | Date` |  |
| `from` | `number \ | Date` |  |
| `to` | `number \ | Date` |  |
| `formatTime` | `(t: number) => string` | `24h "9:30"` | The times on the axis and in the opened card |
| `title` | `string` | `"Blocked on you"` | Shown on top |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Tab: Moves through the waits – the work bars are read, not operated
- Enter / Space: Opens a wait's card – Approve has the focus when it is still open
- Escape: Closes the card and puts the focus back on its wait

## Accessibility

- A labelled region; the agents are a list, every wait a button read with its agent, how long and what it is about
- How many wait right now is in a polite status on top
- The opened wait is a labelled dialog next to its button, with Asked, Waited and Answered written out
- A wait is never pink alone: it is hatched, says its time and its card says Waiting or Resolved in words

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
