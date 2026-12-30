# Guardrail Funnel

The guardrails an agent's traffic passes through, as a funnel – input check, PII redaction, tool allowlist, output check – with how many each stage stopped and what it caught

- Slug: `guardrail-funnel`
- Section: Agents
- Public reference: https://www.affectui.com/components/guardrail-funnel
- License of the reference: Pro public docs; source not used

## When to use

- Showing the deterministic checks an agent's traffic passes – input, PII, tool calls, output – and what each one stops
- A trust page or admin view for a customer-facing agent: how much was redacted, denied or rejected, with real examples
- Watching guardrails live while an agent is under load or being probed

## When not to use

- Asking a person to approve one action – use Approval Card or Permission Request
- Which tools an agent may use at all – use Tool Access Map
- How much an agent may do on its own – use Autonomy Dial

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `stages` | `GuardrailStage[]` | – | The stages in order, the first what came in, the last what got out – { id, label, hint?, passed, blocked?, changed?, verb?, changedVerb?, tone?, icon?, examples?, parts? }. A stage's band is as wide as passed + blocked: blocked shows at its ends in the stage's color, changed as a band in the middle. icon – requests, input, pii, tool, output or delivered – is the small glyph before its name (default by position). examples – { id, text, match?, replace?, rule?, at?, code?, logo?, action?, resolved? } – up to three cards of what it caught. parts – { id, label, value, note? } – up to three rows of what it is made of, shown when it has no examples, e.g. where requests came from or how answers got through |
| `title` | `string` | – | The name in the bar – default Guardrails |
| `agent` | `string` | – | A tag beside the title with the agent's pixel mark |
| `ranges` | `string[]` | – | Time ranges to switch between, e.g. ["1h", "24h", "7d"] – the switch shows with two or more |
| `range` | `string` | – | The picked range |
| `onRangeChange` | `(range: string) => void` | – | Called when a range is picked |
| `live` | `boolean` | – | A live dot in the bar; the agent's mark twinkles |
| `defaultStage` | `string` | – | The stage whose catches show first – default the first that caught something |
| `onStageChange` | `(id: string) => void` | – | Called when a stage is picked by click or Enter |
| `onAction` | `(stageId: string, exampleId: string) => void` | – | Called when someone uses a card's button – Allow once, Override; set resolved on the example afterwards |
| `className` | `string` | – | Extra class on the root – set the color variables on it, e.g. --ui-gdf-t-pink |

## Keyboard

- Tab: The range switch, then one stop for the stages, then the cards' Allow once and Override buttons
- ← / →: The range before or after
- ↑ / ↓: The stage before or after – the panel shows what it caught
- Home / End: The first or the last stage
- Enter / Space: Picks the stage, so its catches stay when you move on
- Esc: Back to the picked stage's catches

## Accessibility

- The stages are a listbox – each reads its name, what it checks, how many got through, how many it stopped or changed and the share of all requests
- The funnel is decoration (aria-hidden) – each stage's label reads the same numbers, the share it stopped included
- The panel is a polite live region, labelled by the stage it shows
- A redacted value shows only masked – the original text is never in the page
- The range switch is a radio group; focus rings show for the keyboard only (:focus-visible)
- A shortened stage name, card title or button label keeps its full text as a tooltip

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
