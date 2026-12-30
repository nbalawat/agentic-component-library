# Judge Bracket

How an LLM judge picks the best of several attempts, as a tournament – two answers at a time, the preferred one moves on, and every match opens both side by side with why

- Slug: `judge-bracket`
- Section: Agents
- Public reference: https://www.affectui.com/components/judge-bracket
- License of the reference: Pro public docs; source not used

## When to use

- LLM-as-a-judge: several models, prompts or temperatures answer the same task and a judge picks the best, two at a time
- Showing why a generated answer won – every match with both answers side by side, the scores and the judge's reason
- Best-of-n for coding agents: several fixes for the same bug, judged on whether they solve the cause, pass the tests and stay small

## When not to use

- Several attempts running at once, without a judge comparing them – use Parallel Attempts
- Trying models one after another until one works – use Fallback Chain
- Comparing many cells of work at a glance – use Fan-out Grid

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `contenders` | `Contender[]` | – | Every attempt, in seed order – 2, 4, 8 or 16; neighbours meet in the first round |
| `Contender` | `{ id, name, icon?, meta?, output? }` | – | name – what makes this attempt different; icon – e.g. the model maker's logo; meta – a quiet line like "118 words · 2.1s"; output – what it produced |
| `verdicts` | `Record<string, { winner, reason?, scores? }>` | – | What the judge decided, by match "round:match" from 0 – e.g. "0:2" is the third match of the first round; scores are for the upper and the lower contender |
| `judging` | `string` | – | The match the judge works on right now, same key – both names shimmer |
| `judge` | `string` | – | Who judges – e.g. "Claude Opus" |
| `task` | `string` | – | What the attempts are for – shown muted next to the title |
| `onPick` | `(winner: Contender) => void` | – | Use the winner – without it, the final has no button |
| `title` | `string` | `"Judge"` | Heading of the bar |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Tab: Into the bracket, match by match, then to the answers and Use
- ← / →: To the match this one feeds, and back to the first one feeding it
- ↑ / ↓: The match above and below in the same round
- Enter / Space: Shows that match's answers; again goes back
- Esc: Back to what the judge works on

## Accessibility

- Every match is a button that says its round, both contenders and who won – or that it's being judged
- The match below the bracket is announced politely when it changes, and the bar says who's ahead
- Winning is never color alone: the winner keeps its full color and a check or its score, the other fades and its line is dashed

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
