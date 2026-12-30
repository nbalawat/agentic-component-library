# Model Usage

How much each AI company's models were used – one stacked bar per company with a segment per model, switch between tokens, cost and requests, and see what it all went into

- Slug: `model-usage`
- Section: Data display
- Public reference: https://www.affectui.com/components/model-usage
- License of the reference: Pro public docs; source not used

## When to use

- Showing how much each AI company's models were used in a period – tokens, cost or requests – and how that splits across their models
- A usage or billing page for a team that runs several providers side by side
- Showing what the usage went into – search, analyze, code, test – across every model, or for one company

## When not to use

- Usage over time, day by day – use KPI Chart or Breakdown Chart
- Plan limits and credits left – use Usage Meter
- Where one run's money went, step by step – use Cost Waterfall

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `companies` | `UsageCompany[]` | – | One bar each, in its color, with its logo and name under it |
| `UsageCompany.models` | `UsageModel[]` | – | A segment each – the most used at the bottom, darkest, the rest in lighter shades of the company's color |
| `UsageModel.usage` | `{ tokens?, cost?, requests? }` | – | What it used in the period, per measure – cost in dollars |
| `UsageModel.tasks` | `Record<kind, { tokens?, cost?, requests? }>` | – | What its usage went into – adds the task list below the bars |
| `UsageCompany.color / logo` | `string / ReactNode` | – | Its color (the palette in order by default) and its logo under the bar and in the card |
| `metrics / defaultMetric` | `UsageMetric[] / UsageMetric` | – | The measures to switch between, and the one shown first – tokens, cost, requests; one alone hides the switch |
| `title` | `string` | – | The period's name above the total – "This week" by default |
| `previous / since` | `{ tokens?, cost?, requests? } / string` | – | Last period's totals – adds "+38% since last week", green up, red down |
| `kinds` | `Record<string, { label, color, icon? }>` | – | Names, colors and icons for task kinds of your own, or to change the built-in ones |
| `className` | `string` | – | Extra class on the root – set the color variables on it |

## Keyboard

- Tab: Two stops: the measure switch, then the chart
- ← / →: Walk the bars – each shows its models in the card and its company's tasks below
- Home / End: The first, the last bar
- Esc: Close the card

## Accessibility

- The bars are buttons named with the company and its total; the card is a tooltip they point to
- The measure switch is a group of pressed buttons
- The task list is named after what it shows – all models, or the company pointed at
- Focus rings show for the keyboard only, in light and dark
- Color never carries meaning alone: every model and task is named with its value

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
