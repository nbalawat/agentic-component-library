# Model Picker

The model menu of an AI chat – point at a model and its speed, quality and cost bars fill, switch on extended thinking and its effort unfolds, with first-token time and price

- Slug: `model-picker`
- Section: Chat
- Public reference: https://www.affectui.com/components/model-picker
- License of the reference: Pro public docs; source not used

## When to use

- The model switch in the toolbar of a chat composer – the place people decide between fast, cheap and smart
- Products with a few models that differ in speed, quality and price, and settings that ride along with the model: thinking, effort, web search
- When people should see what a choice costs them before they send – the tray shows first-token time and price

## When not to use

- Dozens of models from many providers – use Combobox or Command Menu, where people can type to search
- A setting page that lists every parameter – this menu is for the two or three things people change between messages
- A plain two-way choice – Segmented Control says it with less

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `models` | `PickerModel[]` | – | { id, name, description?, icon?, speed?, quality?, cost?, latencyMs?, pricePerM? } – strengths go from 1 to 5 (cost 5 is the most expensive); leave all three out for a router like Auto and the row says "Varies" |
| `value` | `string` | – | Id of the chosen model (controlled) |
| `defaultValue` | `string` | `first model` | Chosen model when uncontrolled |
| `onChange` | `(id: string) => void` | – | Called with the picked model's id |
| `thinking` | `boolean` | – | Extended thinking switch (controlled) |
| `defaultThinking` | `boolean` | `false` | Starting state of the thinking switch |
| `onThinkingChange` | `(on: boolean) => void` | – | Called when the thinking switch flips |
| `webSearch` | `boolean` | – | Web search switch (controlled) |
| `defaultWebSearch` | `boolean` | `false` | Starting state of the web search switch |
| `onWebSearchChange` | `(on: boolean) => void` | – | Called when the web search switch flips |
| `effort` | `"low" \ | "medium" \ | "high"` |
| `defaultEffort` | `"low" \ | "medium" \ | "high"` |
| `onEffortChange` | `(effort) => void` | – | Called with the new effort |
| `open` | `boolean` | – | Controlled open state of the menu |
| `defaultOpen` | `boolean` | `false` | Starts open when uncontrolled |
| `onOpenChange` | `(open: boolean) => void` | – | Called when the menu opens or closes |
| `align` | `"start" \ | "end"` | `"start"` |
| `side` | `"bottom" \ | "top"` | `"bottom"` |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Enter / Space / ↓: On the trigger: opens the menu and moves into the model list
- ↑ / ↓ / Home / End: In the list: moves between models – the tray follows
- Enter / Space: In the list: picks the model and closes the menu
- Tab: From the list to Extended thinking, Effort and Web search
- ← / →: In Effort: Low, Medium, High
- Esc: Closes the menu and returns to the trigger

## Accessibility

- The trigger has aria-haspopup, aria-expanded and aria-controls; its name carries the model and whether thinking is on
- Models are a listbox with options and aria-activedescendant, so focus stays on the list while the arrows move
- Thinking and web search are switches, Effort is a radio group with one tab stop
- While closed the menu is inert; the tray's numbers are announced politely once, not while they roll

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
