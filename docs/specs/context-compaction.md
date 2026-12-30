# Context Compaction

An agent's context window filling up and being compacted – a bar of slices as wide as their tokens, folding into one summary row, or by hand with Compact now

- Slug: `context-compaction`
- Section: Agents
- Public reference: https://www.affectui.com/components/context-compaction
- License of the reference: Pro public docs; source not used

## When to use

- Showing what fills an agent's context during a long run – and what happens when it compacts
- Making auto-compaction visible: which entries went into the summary and how much it saved
- A side panel next to an agent chat or a coding agent's log

## When not to use

- What fills the context by category, with files and tools to remove – use Context Window
- How a run's tokens and cost add up step by step – use Cost Waterfall
- What an agent remembers across runs – use Memory Panel

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `entries` | `ContextEntry[]` | – | What sits in the window, in order – { id, kind, label, tokens, replaces?, before?, count?, apps?, total? }. kind is system, tools, user, assistant, tool, file or summary. apps – { name, path?, icon?, color?, tile? } – shows up to three overlapping logo tiles and +N for the rest of total; path is a one-color logo on a 24 grid, icon any node (a multi-color logo, a glyph) |
| `limit` | `number` | – | The window's size in tokens |
| `threshold` | `number` | – | Share of the limit where it compacts on its own – the dashed mark; from there the percentage turns amber. Default 0.8 |
| `compacting` | `string[]` | – | Ids of the entries being compacted right now – they shimmer, and the bar says Compacting |
| `title` | `string` | – | The name in the bar – default Context |
| `model` | `string` | – | A small tag beside the title, e.g. the model |
| `onCompact` | `() => void` | – | Shows the last row with the colors and a Compact now button |
| `rows` | `number` | – | Rows the list shows before it scrolls – default 7 |
| `className` | `string` | – | Extra class on the root – set the color variables on it, e.g. --ui-cpx-k-file |

## Keyboard

- Tab: One stop for the list, then Compact now
- ↑ / ↓: The entry before or after – its slice lights up, a summary or a row with apps shows its card
- Enter / Space: Keeps a row's card open; Esc closes it
- Home / End: The first or the newest entry
- Space / Enter: Compact now, on the button

## Accessibility

- The bar is a meter – "148K of 200K tokens"
- Every entry reads its kind, what it is and its tokens – a summary also what it was before
- When a summary has folded its entries, a polite live region says how many and from how much to how much
- A row with apps or a summary opens a card on hover, focus or click – every app it brings in, or the entries the summary holds with their sizes
- Focus rings show for the keyboard only (:focus-visible)

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
