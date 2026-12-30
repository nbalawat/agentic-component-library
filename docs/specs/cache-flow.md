# Cache Flow

Where an assistant's requests go – from each source through a semantic cache, straight to an answer or on to a model – with the hit rate and what every path carries

- Slug: `cache-flow`
- Section: Agents
- Public reference: https://www.affectui.com/components/cache-flow
- License of the reference: Pro public docs; source not used

## When to use

- An assistant or API behind a semantic cache, and you want to show how much it answers itself and what still reaches a model
- Making the case for a cache: the hit rate against the period before, and how few requests a second the models still see
- A live view of where requests go – from each source through the cache to a model and on to an answer or an error

## When not to use

- Where the tokens of a single run go – use Token Flow
- Which model a request goes to by rules – use Model Router
- A fast model first and a large one for what it isn't sure of – use Model Cascade
- Where the money of a run goes – use Cost Waterfall

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `sources` | `CacheSource[]` | – | Where requests come from – each its own band and chip |
| `id / name / logo` | `string / string / ReactNode` | – | On a source: its id, its name and its logo on the tag and chip |
| `rate` | `number` | – | On a source: requests a second – the band is as wide as its traffic |
| `hitRate` | `number` | – | On a source: the share answered from the cache, 0–1 |
| `models` | `CacheModel[]` | – | The models that take what the cache can't answer |
| `share` | `number` | – | On a model: its share of the misses, 0–1 – evened out to add up to 1 |
| `errorRate` | `number` | – | On a model: the share of its calls that fail, 0–1 – the red path to Errors |
| `title / subtitle` | `string` | – | The card's title and whose traffic it is – "Semantic cache" by default |
| `agent` | `string` | – | The assistant's id – its pixel mark sits next to the title |
| `previousHitRate` | `number` | – | The hit rate of the period before, 0–1 – for the change next to the big number |
| `ranges` | `CacheRange[]` | – | The periods on the switch, each { id, label, long? } – 24h, 7d and 30d by default |
| `range / onRangeChange` | `string / (id: string) => void` | – | The picked period and what happens when another is picked – uncontrolled when left out |
| `className` | `string` | – | An extra class on the root |

## Keyboard

- No keyboard table in the public docs.

## Accessibility

- The drawing is one image with a sentence: the hit rate, each source's requests a second, what goes to a model and what fails
- The period switch is a radio group – arrow keys move between periods, only the picked one is in the tab order
- The source chips are toggle buttons with aria-pressed; following one changes the sum below to its numbers
- The rolling digits are hidden from screen readers; every number is also read as words
- Colors only add to the words – every node is named and the errors say Errors

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
