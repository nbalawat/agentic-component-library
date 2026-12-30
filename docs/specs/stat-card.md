# Stat Card

One number with its label, how it changed – green or red, lower can be better – and room for a chart below or beside it; numbers roll, the card can be a link

- Slug: `stat-card`
- Section: Data display
- Public reference: https://www.affectui.com/components/stat-card
- License of the reference: Pro public docs; source not used

## When to use

- The KPI row on top of a dashboard – spend, tokens, latency, error rate
- One number with how it changed against the period before, and a small chart under or beside it
- Cards that open a detail view – pass href or onClick and the whole card becomes the target

## When not to use

- A chart that needs axes and a full tooltip – put a Trend Chart in a card of its own
- Many numbers in one table – a Data Table reads better than a wall of cards

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | – | What the number is |
| `value` | `number \ | string` |  |
| `format` | `(n: number) => string` | `1,284 / 2.5B` | Formats a number value |
| `change` | `number` | – | Change in percent against the period before – colored text with an arrow |
| `changeFormat` | `(n: number) => string` | `"12.4%"` | Formats the change; gets the absolute value |
| `changeLabel` | `string` | – | Quiet text after the change, e.g. "vs last week" |
| `lowerIsBetter` | `boolean` | `false` | A rise is bad news – red – and a fall good news – green |
| `icon` | `ReactNode` | – | A 16px icon before the label |
| `chart` | `ReactNode` | – | Any chart – a Trend Chart sparkline fits it exactly |
| `layout` | `"stacked" \ | "inline"` | `"stacked"` |
| `footer` | `ReactNode` | – | The card's last row |
| `loading` | `boolean` | `false` | Placeholders instead of number, change and chart – the card keeps its size |
| `href` | `string` | – | Makes the whole card a link |
| `onClick` | `() => void` | – | Makes the whole card a button |
| `hitProps` | `HTMLAttributes` | – | Extra attributes for the link or button – e.g. role="tab", aria-selected and tabIndex when the cards pick what a chart shows |
| `action` | `ReactNode` | – | A small control in the top right corner – a menu or filter; stays clickable on a link card |
| `selected` | `boolean` | – | One card of a set is picked: false fades the card's content |
| `className` | `string` | – | Extra class on the card |
| `style` | `CSSProperties` | – | Inline styles on the card, e.g. CSS variables |
| `--ui-stat-skel-h` | `CSS variable` | `44px` | Height of the chart placeholder while loading – match it to a taller chart |

## Keyboard

- Tab: Focus the card when it is a link or a button, then the chart inside it
- Enter: Open the card's link or press its button

## Accessibility

- Screen readers hear the final value and the change in words ("up 16.5% vs last week"), never a number on its way
- A link or button card names its label, value and change; the chart inside stays reachable on its own
- While loading the card is marked busy

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
