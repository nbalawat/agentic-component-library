# Reasoning Summary

How an agent spent its time on one answer, in one small card – a bar with a segment per step, the time per kind, the models that took part and the sources it searched

- Slug: `reasoning-summary`
- Section: Agents
- Public reference: https://www.affectui.com/components/reasoning-summary
- License of the reference: Pro public docs; source not used

## When to use

- Showing how long an agent thought about one answer, and what it spent that time on – searching, analyzing, coding, testing
- Showing which models took part in one answer, how hard each one thought, what it did and what it cost
- A small card above or below an answer that says where it came from, with the steps and sources one click away

## When not to use

- A live "thinking…" line while the answer streams – use Thinking State
- Every span of a run with its nesting and timing – use Trace Waterfall
- Where a run's money went, step by step – use Cost Waterfall

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `steps` | `ReasonStep[]` | – | Every step in order – one bar segment each, as wide as its share of the time |
| `ReasonStep.kind / label` | `string / string` | – | What kind of step it is – its color and icon – and what it did, shown in Steps |
| `ReasonStep.ms / running` | `number / boolean` | – | How long it took; leave ms out on a running step and it counts on its own |
| `ReasonStep.model` | `string` | – | The id of the model that did it – ties the step to its model for highlighting and details |
| `models` | `ReasonModel[]` | – | One row each: logo, name, an effort meter, role and time; a click opens its details below |
| `ReasonModel.effort` | `"low" \ | "medium" \ | "high" \ |
| `ReasonModel.provider / tokens / cost / note` | `string / { input?, output? } / number / string` | – | Its details: who makes it, what it read and wrote, what it cost in dollars, and why it was picked |
| `sources / sourceCount` | `ReasonSource[] / number` | – | The stacked logos and the Sources list (name, detail, href); sourceCount when there were more than you pass |
| `running` | `boolean` | – | Still reasoning – the header says "Reasoning", the mark twinkles, the bar leaves room to grow |
| `estimate` | `number` | – | How long it will likely take (ms) – the grey track at the end of the bar shows what's probably left |
| `kinds` | `Record<string, { label, color, icon? }>` | – | Names, colors and icons for kinds of your own, or to change the built-in ones |
| `agent` | `{ id, color? }` | – | The agent behind it – its id picks its pixel mark, color tints it (blue by default) |
| `defaultOpen` | `boolean` | – | Steps open from the start |
| `className` | `string` | – | Extra class on the root – set the color variables on it |

## Keyboard

- Tab: Four stops: the kinds, the models, Sources, Steps
- ← / → / ↑ / ↓: Walk the kinds (two columns) or the models – what belongs with the focused one lights up
- Home / End: The first, the last kind or model
- Enter / Space: Open or close a model's details, the Sources list or the Steps list
- Esc: Close whatever is open

## Accessibility

- The bar is an image named with the time per kind; every segment has its step and time as a tooltip
- Models, Sources and Steps are buttons with aria-expanded and point at what they open; each model is named with its role, time and effort
- A polite live region says "Reasoned for 11s, 6 steps" once it's done
- A focused kind or model lights up what belongs with it, as pointing does
- Focus rings show for the keyboard only, in light and dark
- Color never carries meaning alone: every kind has its name and icon, effort its word in the label

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
