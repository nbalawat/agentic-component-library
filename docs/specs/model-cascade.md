# Model Cascade

A fast model answers first, a large model takes what it isn't sure of and a person the rest – every request a square in the row where it stopped, with the cost saved

- Slug: `model-cascade`
- Section: Agents
- Public reference: https://www.affectui.com/components/model-cascade
- License of the reference: Pro public docs; source not used

## When to use

- A cascade of models – a fast, cheap one answers first, a large one takes what it isn't sure of, a person takes the rest – and you want to show how much stops where
- Making the case for a cascade: what it costs per 1,000 requests and how fast it answers, against sending everything to the large model
- A live view of a pipeline that extracts, classifies or answers in bulk – invoices, tickets, leads – where every request is one square

## When not to use

- Picking one model per request by rules – use Model Router
- One request trying models until one answers – use Fallback Chain
- Where to set the threshold between a model and a person – use Confidence Gate
- Where the money of a single agent run goes – use Cost Waterfall

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `CascadeItem[]` | – | The latest requests, oldest first – the last one is the newest and is shown in the input card |
| `tier` | `string` | – | On an item: the id of the tier that settled it – every tier before it saw it too, for time and cost |
| `title / text / source / output` | `string / string / { name, logo? } / { name, value }` | – | What came in, where from, and the answer it got ("total: $1,284.00") – shown for the newest request |
| `tiers` | `CascadeTier[]` | – | The tiers in the order a request goes through them |
| `name / subtitle` | `string` | – | On a tier: its name and what it does here |
| `kind` | `"model" \ | "person"` |  |
| `tone` | `"blue" \ | "purple" \ | "pink" \ |
| `latencyMs / costPer1k` | `number` | – | On a tier: how long one request takes and what 1,000 cost – a person's cost is shown per request |
| `logo` | `ReactNode` | – | On a tier: your own logo instead of the mark |
| `baseline` | `string` | – | The tier the sum compares against, as if it took everything – the last model tier by default |
| `window` | `number` | – | How many of the latest requests are shown and counted – 120 by default |
| `className` | `string` | – | An extra class on the root |

## Keyboard

- No keyboard table in the public docs.

## Accessibility

- A polite live region says each request as it settles: who answered it and what
- Each tier's share is read as words – "86% of requests, 103 in all" – and its time and cost with what they mean
- The squares are drawn for the eye and hidden from screen readers; the numbers carry the same
- The rolling digits are hidden from screen readers; the sum is read as one sentence against the baseline
- Colors only add to the words – every tier is named and every answer carries the name of who gave it

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
