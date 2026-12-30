# Model Router

How a gateway splits its traffic across AI models – streaks of light into each model's line, as wide as its share; pick Cost, Balanced or Quality and the split and price change

- Slug: `model-router`
- Section: Agents
- Public reference: https://www.affectui.com/components/model-router
- License of the reference: Pro public docs; source not used

## When to use

- Showing how an AI gateway splits its traffic across models – and letting people pick a strategy for it
- Comparing what a cheaper or a stronger split would cost against the policy that's live, before deploying it
- Setting a fallback model that takes over when another one fails

## When not to use

- How much each model was used over a period – use Model Usage
- Picking one model for a chat – use Model Picker
- Requests routed to agents rather than models – use Agent Router

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `models` | `RouterModel[]` | – | The models the gateway routes to, top to bottom – each a line in the flow and a row in the table |
| `RouterModel` | `{ id, name, provider?, logo?, color?, p95, cost }` | – | p95 is the latency in seconds, cost the price per 1K tokens in dollars; provider shows on hover |
| `strategies` | `{ id, label, shares }[]` | – | The switch on top – shares are each model's part of the traffic by id, scaled to add up to 100% |
| `live` | `{ strategy, fallback: { enabled, from, to } }` | – | The policy that's live now – where it starts, and what the blended cost is compared to |
| `version` | `number` | – | The live policy's version – "Policy v14"; it goes up by one with every deploy |
| `environment` | `string` | – | Where it runs – "chat-prod", shown in the header and the footer |
| `onDeploy` | `(policy) => void \ | Promise<void>` |  |
| `onChange` | `(policy) => void` | – | Every edit to the strategy or the fallback |
| `title` | `string` | – | The heading and the section's accessible name |
| `className` | `string` | – | Extra class on the root – set the color variables on it |

## Keyboard

- No keyboard table in the public docs.

## Accessibility

- The strategy switch is a radio group with one tab stop – arrows move between Cost, Balanced and Quality
- The fallback is a switch with its state; each model picker opens a menu with Enter, Space or the arrows – arrows, Home and End move, Enter picks, Esc closes and puts focus back, Tab leaves it
- Revert moves focus to Deploy, so it never gets lost when the button goes away
- The routes are a real table with column and row headers
- The footer says Live, Unsaved changes or Deploying in words and is announced as it changes; Deploy is aria-disabled until something changed
- The flow is decoration and hidden from screen readers – the table carries the numbers
- A focus ring shows only for the keyboard

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
