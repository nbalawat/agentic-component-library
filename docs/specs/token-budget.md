# Token Budget

How many tokens an agent's runs take against a limit – the average per run large, every run as a bar in its model's color, the part above the limit in pink

- Slug: `token-budget`
- Section: Agents
- Public reference: https://www.affectui.com/components/token-budget
- License of the reference: Pro public docs; source not used

## When to use

- How many tokens an agent's runs take against a per-run limit – and which model burned them
- A dashboard tile next to other agent chart cards, live as new runs come in

## When not to use

- Where the tokens of one run went – use Token Flow
- How much of a model's context one run fills – use Context Window
- Money over a billing period – use Usage Meter or Cost Waterfall

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `runs` | `BudgetRun[]` | – | { id, tokens, model?, label? } – oldest first, the last one is the latest; ids keep the bars in place as new runs come in |
| `limit` | `number` | – | Tokens per run to stay under – a pink line with its number on the left; the part of a bar above it turns pink |
| `models` | `BudgetModel[]` | – | { id, name, color? } – the bars' colors and the legend; colors default to green, cyan, purple, amber, blue |
| `title` | `string` | `"Token Budget"` | Heading on the frame |
| `icon` | `ReactNode` | – | A small mark before the title – defaults to a coin, in green |
| `actionLabel / onAction` | `string / () => void` | `"Open"` | The button on the top right – it shows when onAction is given |
| `formatTokens` | `(n: number) => string` | `"184k" / "1.2M"` | Formats every count |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Tab: Moves into the runs (one stop) and on to Open
- ArrowLeft / ArrowRight: Walks the runs and shows each one's model, tokens and how far it went over; Home and End jump to the oldest and the latest
- Esc: Lets go of the run

## Accessibility

- The runs are a single tab stop; the run you're on is its description
- How many runs went over is said in words, not only in pink

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
