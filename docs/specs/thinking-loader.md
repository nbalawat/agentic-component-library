# Thinking Loader

A small working pill for AI replies – an eight-ray spinner and a shimmering label that rolls through phases and settles on a check

- Slug: `thinking-loader`
- Section: Chat
- Public reference: https://www.affectui.com/components/thinking-loader
- License of the reference: Free public docs

## When to use

- The wait between sending a prompt and the first streamed token – one line that says what the model is doing
- Agent and pipeline steps with real labels: searching, reading, running a tool, writing
- Inline in a chat bubble or next to a button where a full panel would be too much

## When not to use

- When people should see the sources and every step – use Thinking State
- Page or data loading with no phases – a skeleton or a plain spinner reads calmer
- Waits under half a second – the loader would only flash

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `phases` | `string[]` | `["Thinking", "Searching the web", "Reading sources", "Writing response"]` | Labels to walk through, one after another |
| `interval` | `number` | `2200` | Time per phase in ms when the phase isn't controlled |
| `phase` | `number` | – | Controlled index into phases – the timer stops and the loader shows this phase |
| `loop` | `boolean` | `false` | Start over after the last phase instead of holding it |
| `done` | `boolean` | `false` | Turns the spinner into a check and the label into doneLabel; setting it back to false starts over |
| `doneLabel` | `string \ | ((seconds: number) => string)` | `(s) => `Thought for ${s}s`` |
| `size` | `"sm" \ | "md"` | `"md"` |
| `variant` | `"pill" \ | "plain"` | `"pill"` |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- No keyboard table in the public docs.

## Accessibility

- role="status" with aria-live="polite": screen readers hear each new phase and the done label once
- The spinner, the check and the label rolling out are aria-hidden; the shimmer copy has empty alt text, so labels are read once

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
