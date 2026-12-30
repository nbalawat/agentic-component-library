# Color Picker

A swatch button that opens a color card – saturation, brightness, hue and optional opacity, a hex field that also reads rgb(), and named presets

- Slug: `color-picker`
- Section: Inputs
- Public reference: https://www.affectui.com/components/color-picker
- License of the reference: Free public docs

## When to use

- Picking a color that belongs to something: an agent, a project, a label, a calendar
- Brand or theme settings where any color is allowed, with a few presets to start from
- ColorPickerPanel: the same card right in a form or a settings page, without the button

## When not to use

- Only a handful of fixed colors – a row of swatches as a radio group (the presets alone) or the Toggle Group is quicker
- A color that is really a status or a kind – use the Select or the Segmented Control with named options
- Anything that isn't a color – the Popover is the base for other small floating forms

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` | – | The color as lowercase hex – "#0190fe", or "#0190fecc" when alpha is on and opacity is below 100%. From outside it also takes #rgb and rgb() |
| `defaultValue` | `string` | `"#0190fe"` | The starting color when value isn't controlled |
| `onValueChange` | `(value: string) => void` | – | Called on every change, while dragging too |
| `alpha` | `boolean` | `false` | Shows the opacity slider and its percentage; without it, opacity in a value is dropped |
| `presets` | `(string \ | { value: string; label: string })[]` |  |
| `open` | `boolean` | – | ColorPicker only – whether the card is open; leave it out to let the picker handle it |
| `defaultOpen` | `boolean` | `false` | ColorPicker only – open from the first render, without taking the focus |
| `onOpenChange` | `(open: boolean) => void` | – | ColorPicker only – called when the button, a press outside, Escape or tabbing away opens or closes it |
| `label` | `string` | `"Color"` | ColorPicker only – what the color is for; names the button ("Agent color: #0190FE") and the card |
| `showValue` | `boolean` | `true` | ColorPicker only – the hex next to the swatch; off: a square swatch button |
| `size` | `"sm" \ | "md"` | `"md"` |
| `side` | `"bottom" \ | "top"` | `"bottom"` |
| `align` | `"start" \ | "end"` | `"start"` |
| `name` | `string` | – | ColorPicker only – sends the hex with a form (a hidden input) |
| `...button / div props` | `ComponentProps<"button"> \ | ComponentProps<"div">` |  |

## Keyboard

- Enter / Space: On the button: opens the card, the focus lands on the area
- ← / →: Area: less or more saturation · sliders: down or up by 1
- ↑ / ↓: Area: brighter or darker · sliders: up or down by 1
- Shift / Arrows: Steps of 10
- Page Up / Page Down: Area: brightness by 10 · sliders: by 10
- Home / End: Area: no or full saturation · sliders: the start or the end
- Enter: In the hex field: takes what you typed (#rgb waits for this; six digits and rgb() apply as you type)
- Arrows: In the presets: moves to the next swatch and picks it – one tab stop for all of them
- Esc: Closes the card – the focus goes back to the button

## Accessibility

- The area and every slider are role="slider" with a name and a spoken value: "Saturation 64%, brightness 99%", "210°, blue", "80%"
- The button says what the color is for and which one it is ("Agent color: #A651F0"), with aria-haspopup and aria-expanded
- The card is a non-modal dialog named by label; it takes the focus only when it is opened, never from the first render
- The presets are a radio group with names – "Blue" instead of a hex – so the chosen one is announced
- The hex field has no ring, only a firmer edge; a value it can't read gets a red edge and aria-invalid on Enter, and is dropped when you leave
- Rings show only under keyboard focus (:focus-visible), never after a click or a drag

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
