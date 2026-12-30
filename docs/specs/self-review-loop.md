# Self-Review Loop

An agent that critiques and rewrites its own work until it passes – every round a turn of a spiral winding in, the score rising in the middle

- Slug: `self-review-loop`
- Section: Agents
- Public reference: https://www.affectui.com/components/self-review-loop
- License of the reference: Pro public docs; source not used

## When to use

- An agent that checks its own work before you see it: a writer drafts, a critic scores and says what is wrong, the writer tries again
- Showing how good a result got and why – every round with the critic's verdict, the score it gave and how much it rose
- Loops with a limit: the rounds still allowed wait as loading rows, and the loop says when it passed or when it stopped

## When not to use

- Several attempts racing at once and the best one picked – use Parallel Attempts
- A judge comparing answers two at a time – use Judge Bracket
- A whole team's steps and every time the run went back – use Agent Loop

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `rounds` | `ReviewRound[]` | – | { id, draft, critique?, score?, phase? } oldest first – pass them again whenever a round starts, moves on or gets its score |
| `phase` | `"writing" \ | "reviewing" \ | "done"` |
| `score` | `number` | – | Per round – the critic's score, 0–100; at or above the threshold the round passes |
| `critique` | `string` | – | Per round – what the critic found, the round's one line once it is done |
| `draft` | `string` | – | Per round – what the writer did; shown on hover and read to screen readers |
| `writer` | `ReviewAgent` | `{ id: "writer", name: "Writer" }` | { id, name, color? } – who writes; blue unless you give a color |
| `critic` | `ReviewAgent` | `{ id: "critic", name: "Critic" }` | { id, name, color? } – who reviews; purple unless you give a color |
| `threshold` | `number` | `85` | The score a round needs to pass |
| `maxRounds` | `number` | `5` | How many rounds the loop may take – one turn of the spiral each, 1 to 12 |
| `task` | `string` | – | What the loop works on, next to the title |
| `title` | `string` | `"Self-review"` | Shown on top |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Tab: Nothing to focus – the loop is read, not operated; put actions like Approve next to it

## Accessibility

- A labelled region; the rounds are an ordered list, each read as its round, what the writer did, the critic's verdict and the score out of 100
- Where the loop stands – "Round 2 · Reviewing", "Passed in 3 rounds" – is announced politely when it changes
- The spiral, the rings and the loading rows are decoration and hidden from screen readers
- Passing is never color alone: the status says it in words and the score says "passed"

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
