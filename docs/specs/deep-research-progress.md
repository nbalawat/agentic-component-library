# Deep Research Progress

An agent researching a question – the sources it finds on the left, the report taking shape section by section on the right, a line running from each source to the section it feeds

- Slug: `deep-research-progress`
- Section: Agents
- Public reference: https://www.affectui.com/components/deep-research-progress
- License of the reference: Pro public docs; source not used

## When to use

- A deep research or analysis agent at work – what it has read, what it is writing, and how far along it is
- Making a long run worth the wait: every source and citation shows up as it happens, and the person can steer a section
- Research, due-diligence, market-analysis or sales-intelligence products that turn the web into a report

## When not to use

- The finished answer with its sources – use Cited Answer
- One agent's steps and tools in general – use Agent Monitor or Agent Workbench
- A plan with steps to approve – use Agent Plan

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `question` | `string` | – | What the agent was asked – not shown; it names the region for screen readers ("Deep research: …") |
| `sources` | `ResearchSource[]` | – | What it found, in order – { id, title, domain, logo?, full?, color?, status, quote?, mark?, sections? }. status is queued, reading, read or skipped. logo is a small node on a white tile – with full, a whole app icon with its own background (Adobe's PDF, Stripe) that fills the tile edge to edge; without a logo, the domain's first letter – white on color, if given. quote and mark fill the source's card; sections are the ids it feeds |
| `sections` | `ResearchSection[]` | – | The report, in order – { id, title, status, summary?, words?, cites?, deeper? }. status is queued, writing or done; cites are source ids, their logos stack up beside the summary |
| `agent` | `{ id, name, model?, logo? }` | – | Who researches – id draws its pixel mark, model and logo show as a tag |
| `elapsed` | `number` | – | Seconds since it started – shown as a clock while it runs |
| `status` | `"running" \ | "done" \ | "stopped"` |
| `onStop` | `() => void` | – | Shows Stop while it runs |
| `onDeeper` | `(sectionId: string) => void` | – | Shows Dig deeper on every section that isn't done – set deeper on it to show the tag |
| `onOpen` | `() => void` | – | Shows Open report at the right of the footer row when it's done |
| `rows` | `number` | – | The source list is as tall as the report beside it and scrolls – it never shows fewer rows than this (or than it has). Default 4 |
| `className` | `string` | – | Extra class on the root – set the color variables on it, e.g. --ui-rsh-blue |

## Keyboard

- Tab: Stop, then one stop for the source list, then Dig deeper on each open section
- ↑ / ↓: The source before or after – its card shows
- Home / End: The first or the last source
- Enter / Space: Keeps a source's card open; Esc closes it

## Accessibility

- The sources are a listbox – every option reads its title, site and whether it was read
- A polite live region says what the agent reads or writes now, and when the report is ready
- The footer ring reads "2 of 5 sections written"; citations read as a count
- Focus rings show for the keyboard only (:focus-visible)

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
