# Belief Trail

Watch an agent change its mind source by source – every source it reads pulls a trail toward yes or no, until it lands on a verdict with how sure it is

- Slug: `belief-trail`
- Section: Agents
- Public reference: https://www.affectui.com/components/belief-trail
- License of the reference: Pro public docs; source not used

## When to use

- A research agent answers a yes-or-no question – does this rule apply, is this claim true, should we move the date – and you want to see how it got there
- Showing which sources moved the agent toward yes and which pulled it toward no, so people can check the ones that mattered
- Live research: sources appear as the agent reads them and the verdict lands with how sure it is

## When not to use

- A log of everything several agents did, not one belief – use Agent Activity Log
- Where each sentence of an answer came from – use Source Map
- Several agents voting on one answer – use Agent Consensus

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `sources` | `BeliefSource[]` | – | { id, title, domain?, icon?, href?, belief?, note? } – in reading order; belief 0–100 is how sure the agent is afterwards that the answer is yes, left out while it reads; icon is the source's logo, about 14px; href makes the chip a link; domain and note show on hover |
| `expected` | `number` | – | How many sources the agent plans to read – the ones still to come wait as loading rows, and the verdict row is reserved, so nothing jumps |
| `prior` | `number` | `50` | How sure the agent was before it read anything – where the trail starts |
| `labels` | `{ no: string; yes: string }` | `{ no: "No", yes: "Yes" }` | The two ends of the scale, also used in the verdict |
| `agent` | `{ id: string; name: string; color?: string }` | `{ id: "researcher", name: "Researcher" }` | The agent that researches – drawn with its pixel mark; the name is read to screen readers |
| `question` | `string` | – | What the agent answers, next to the title |
| `title` | `string` | `"Belief trail"` | Shown on top |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Tab: Moves to sources with an href; the trail itself is read, not operated

## Accessibility

- A labelled region; the sources are a list, each read with its title, where the belief stands after it and why it moved
- Where the research stands – "Reading 3/6", then the verdict like "Yes · 88%" – is announced politely when it changes
- The trail, dots, rungs and progress circle are decoration and hidden from screen readers
- Direction is never color alone: every row says how far it moved (+18, −13) and the verdict is written out

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
