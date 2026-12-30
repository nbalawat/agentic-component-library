# Model Fit

Which local open-weight models run on your machine – how much memory each needs, and switching the quantization recolors which ones fit

- Slug: `model-fit`
- Section: Data display
- Public reference: https://www.affectui.com/components/model-fit
- License of the reference: Pro public docs; source not used

## When to use

- Showing which local, open-weight models run on someone's machine before they download one
- Comparing quantizations (Q4, Q5, Q8, F16) and how much memory each model needs at each
- A model library, a desktop app for local models or a hardware page that answers "will this run on my laptop?"

## When not to use

- Picking one model to chat with – use Model Picker
- Showing how requests are sent between hosted models – use Model Router
- Spend or tokens used by hosted models over time – use Model Usage

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `models` | `FitModel[]` | – | The models: id, name, params (in billions), and optionally context, icon and sizes per quantization in GB |
| `machine` | `{ name: string; detail?: string; total: number; free: number; icon?: ReactNode }` | – | The machine: its name and chip (shown together as the title), total memory and what is free for models, in GB |
| `quants` | `FitQuant[]` | `Q4, Q5, Q8, F16` | The quantizations to switch between – id, label and bits per weight |
| `quant` | `string` | – | The quantization shown – leave it out and the component keeps it |
| `onQuantChange` | `(quant: string) => void` | – | Called when someone picks another quantization |
| `title` | `string` | `"Model fit"` | Read to screen readers as the section's name |
| `className` | `string` | – | Extra class on the outer element |

## Keyboard

- Tab: Moves to the quantization switch
- ← / →: Picks the previous or next quantization (mirrored in right-to-left pages)
- Home / End: Picks the first or last quantization

## Accessibility

- The quantization switch is a radiogroup with one tab stop; the picked option is aria-checked
- Every model reads its size, the memory it needs, what is free and whether it fits – the bars and meters are hidden from screen readers
- Fit is never told by color alone: the meter, the numbers and the summary carry it too

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
