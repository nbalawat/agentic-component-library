# Token Forecast

What your agents used week by week and where it's heading – the line turning pink once a model joined, and a fan of the likely and possible forecast

- Slug: `token-forecast`
- Section: Data display
- Public reference: https://www.affectui.com/components/token-forecast
- License of the reference: Pro public docs; source not used

## When to use

- Showing what your agents used week by week and where it's heading by the end of the period
- Making clear what drove a jump – a model or agent added, marked with its logo where it happened
- Planning a token budget: the forecast with its change on now, in a fan of the likely and the possible range

## When not to use

- Spend split by model or provider – use Model Usage
- One budget filling up against its limit – use Token Budget
- A single number with a small trend line – use KPI Chart

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | – | The chart's name, top left |
| `points` | `ForecastPoint[]` | – | { label, value?, forecast?, low?, high?, tick? } – one per week; value for what was used, forecast for what's to come, low and high for a forecast week's likely range – the fan's inner part, the possible one twice as wide, tick for a label on the x-axis |
| `events` | `ForecastEvent[]` | – | { at, label, logo? } – what changed and at which point; a line from the top with the logo on a white tile, a card with the week and the growth since on hover or focus |
| `periods` | `{ id: string; label: string }[]` | – | The periods in the switch, top right – two or more, or no switch |
| `period` | `string` | – | The period shown – the first by default |
| `onPeriodChange` | `(id: string) => void` | – | Called with the period picked; pass the points for it |
| `usedLabel` | `string` | – | The first number's name – "This week" by default |
| `forecastLabel` | `string` | – | The second number's name – "Forecast" by default |
| `likelyLabel` | `string` | – | The fan's inner part in the tooltip – "Likely" by default |
| `possibleLabel` | `string` | – | The fan's outer part in the tooltip – "Possible" by default |
| `unit` | `string` | – | After the numbers – "tokens" by default |
| `format` | `(n: number) => string` | – | Formats every value – 7.4M, 980k by default |
| `className` | `string` | – | An extra class on the root |

## Keyboard

- Tab: The period switch, the chart, then each event's logo
- ← / →: Read the week before or after – on the chart
- Home / End: The first or the last week
- Esc: Hide the tooltip

## Accessibility

- The switch's options are buttons with aria-pressed
- Each event's logo is a button labelled with what changed, the week and the growth since; its card shows on focus too
- The chart is one focusable group; a polite live region reads the week focused – its value, the likely and the possible range, or the forecast
- A focus ring shows only for the keyboard
- The chart reads left to right in any page; the title and labels keep their own direction

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
