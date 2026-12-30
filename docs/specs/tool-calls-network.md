# Tool Calls Network

Every LLM and tool call of an agent run as rows, like the Network tab of DevTools – a waterfall per call, filters, sorting, and each call's request, response and retries as JSON

- Slug: `tool-calls-network`
- Section: Agents
- Public reference: https://www.affectui.com/components/tool-calls-network
- License of the reference: Pro public docs; source not used

## When to use

- Debugging an agent run call by call – every LLM and tool call as a row, like the Network tab of the browser's developer tools
- Finding the slow, failed or retried calls: filter to errors or retries, sort by time or size, and open one for its request and response
- Watching a run live – new calls stream in at the bottom and the waterfall follows the leading edge while it runs

## When not to use

- Who called whom, as a tree of spans – use Trace Waterfall or Agent Flame Graph
- Which steps set the run's total time – use Critical Path
- A single tool call in a chat – use Tool Call Card

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `calls` | `NetworkCall[]` | – | Every call – { id, name, detail?, kind, status, agent, start, end?, phases?, tokensIn?, tokensOut?, bytes?, code?, icon?, request?, response?, error?, retries? } |
| `kind / status` | `"llm" \ | "tool" / "queued" \ | "running" \ |
| `start / end` | `number` | – | ms from the start of the run – leave end out while the call runs |
| `phases` | `{ queued?: number; waiting?: number }` | – | Queued ms and the wait for the first token (LLM) – the rest is streaming or tool exec |
| `request / response` | `unknown` | – | An object or a string – JSON strings are pretty-printed, big bodies show their start with a Show all button |
| `retries` | `NetworkAttempt[]` | – | Earlier attempts, oldest first – { start, duration, code?, error? } |
| `agents` | `NetworkAgent[]` | – | { id, name, color? } – the pixel mark's color defaults to blue for the first agent, then a palette |
| `now` | `number` | – | The clock in ms from the start of the run – e.g. a faster one for a demo |
| `startedAt` | `number` | – | Epoch ms – without now the component keeps its own clock while anything runs |
| `live` | `boolean` | – | Whether the run still goes – defaults to true while a call is queued or running |
| `openId / defaultOpenId / onOpenChange` | `string \ | null / (id, call?) => void` |  |
| `rows` | `number` | – | How many rows show before the list scrolls – 12 by default; the height stays fixed |
| `title` | `string` | – | Names the list for screen readers |
| `className` | `string` | – | An extra class on the root |

## Keyboard

- No keyboard table in the public docs.

## Accessibility

- The list is a treegrid with one row in the tab order – ↑ ↓, PgUp PgDn, Home and End move; Enter or Space opens the details
- With the details open the arrows keep moving and the details follow; Esc closes them and focus goes back to the row
- The details' tabs move with ← → Home End; the request and response blocks can be focused and scrolled, each with a Copy button
- The filters are a radio group – one tab stop, the arrows pick; the column heads are buttons with aria-sort
- The overview strip takes the keyboard too: an arrow picks a time range, arrows move it, Shift and an arrow resize it, Esc clears it
- Every row reads as one line – "browser.open staging.acme.dev, Tool call by Test Runner, Failed 401, 1.4s"
- A focus ring shows only for the keyboard; the search field has none – its edge firms up instead
- The phases' legend is a tooltip on the Waterfall head – on hover and keyboard focus

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
