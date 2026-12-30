# Token Flow

Where an agent's tokens and cost go, as a Sankey diagram of cards – system prompt, tool results and memory flow into the models and on into answered, retried or cancelled

- Slug: `token-flow`
- Section: Agents
- Public reference: https://www.affectui.com/components/token-flow
- License of the reference: Pro public docs; source not used

## When to use

- Showing where an agent run's tokens and money went – from what filled the prompt, through each model, to what came of it
- Making waste visible: how much went into retries and cancelled calls, and which sources and models fed them
- A cost panel next to a run's trace, or a report after a run

## When not to use

- How the cost adds up step by step in order – use Cost Waterfall
- What fills one context window right now – use Context Window or Context Compaction
- Usage per model over days or weeks – use Model Usage

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `sources` | `TokenSource[]` | – | The left column – { id, label, kind?, color?, avatar?, apps?, total?, file? }. kind is system, user, agent, tool, file or memory and picks the icon and the color; avatar is a photo for you; apps – { name, path?, icon?, color?, tile? } – show as up to three overlapping logo tiles and +N for the rest of total; file is the extension printed on the page |
| `models` | `TokenModel[]` | – | The middle column – { id, label, logo?, price?, color? }. logo is any node on a small white tile (without it the first letter); price is a blended $ per million tokens, shown as $ / 1K in its details; color makes the bands shade into it – without one the model is a quiet hub and its bands soften toward it |
| `outcomes` | `TokenOutcome[]` | – | The right column – { id, label, tone?, color? }. tone is delivered (green check), retried (orange arrows) or wasted (red cross) |
| `links` | `TokenLink[]` | – | The bands – { from, to, tokens, cost? }, from a source to a model or from a model to an outcome. Others are left out, the same pair twice is added up |
| `previous` | `{ tokens?, cost? }` | – | The last run's totals – once the run is done the head shows a badge, e.g. −12% vs last run, green when it's less, red when it's more |
| `unit` | `"tokens" \ | "cost"` |  |
| `defaultUnit` | `"tokens" \ | "cost"` |  |
| `onUnitChange` | `(unit) => void` | – | Called when the switch moves |
| `streaming` | `boolean` | – | The run is still going – the wave sweeps across the bands faster and the pixel marks twinkle |
| `title` | `string` | – | The name in the head – default Token flow |
| `height` | `number` | – | The diagram's height in px – default 400; it grows when a column has more cards than fit (from eight on, cards go to one line) |
| `className` | `string` | – | Extra class on the root – set the color variables on it, e.g. --ui-tfl-k-tool |

## Keyboard

- Tab: The switch, then every card, column by column
- ↑ / ↓: The card above or below in its column – its path comes forward
- ← / →: The nearest card in the column before or after
- Home / End: The first source or the last outcome
- Enter / Space: Opens the card's details – a model's price per 1K, what came in and went out; again closes them
- Esc: Closes the details and lets go of what is lit, from anywhere
- ← / →: Tokens or $, on the switch

## Accessibility

- Every card is a button that reads its name, tokens, cost, share and where it goes – "Tool results, 182K tokens, $0.87, 54% of all – to Claude Sonnet 5.5 104K, GPT-5.5 46K, Gemini 3 Flash 32K"; a model also its price per 1K
- The details open as a labelled dialog next to the card; Esc or a click outside closes them
- The switch is a radio group – Tokens or Cost in dollars
- The bands, the wave and the tag are drawn for the eye only; the buttons carry the same numbers
- Focus rings show for the keyboard only (:focus-visible)

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
