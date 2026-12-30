# Tool Activity

Which tools an agent used, day by day, as a field of dots – each lights up in its tool's color, the stronger the busier, with today's calls and the total on top

- Slug: `tool-activity`
- Section: Agents
- Public reference: https://www.affectui.com/components/tool-activity
- License of the reference: Pro public docs; source not used

## When to use

- Which tools an agent reached for, day by day – and how busy it was – at a glance
- A dashboard tile next to other agent chart cards, live as today's calls come in

## When not to use

- Which tools an agent may use at all – use Tool Access Map
- One run's tool calls in order – use Tool Call Card or Trace Waterfall

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `tools` | `ActivityTool[]` | – | { id, name, color? } – one row each, top to bottom; colors default to blue, pink, purple, cyan, orange, green, teal, amber |
| `days` | `ActivityDay[]` | – | { label, counts } – oldest first, the last one is today; counts are per tool id, labels must be unique |
| `unit` | `string` | `"calls"` | What a count is |
| `title` | `string` | `"Tool Activity"` | Heading on the frame |
| `icon` | `ReactNode` | – | A small mark before the title – defaults to a bolt, in orange |
| `actionLabel / onAction` | `string / () => void` | `"Open"` | The button on the top right – it shows when onAction is given |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Tab: Moves into the dots (one stop) and on to Open
- ArrowLeft / ArrowRight / ArrowUp / ArrowDown: Walks the days and tools and shows each one's calls; Home and End jump to the first and the last day
- Esc: Lets go of the dot

## Accessibility

- The dots are a single tab stop; the dot you're on is its description – tool, day and calls
- The total, today's calls and how many days and tools it covers are plain text

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
