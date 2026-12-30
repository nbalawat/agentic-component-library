# Inference Trace

One request to a local model as a waterfall – loading, prefill, decode and streaming on one time axis, with time to first token and tokens per second

- Slug: `inference-trace`
- Section: Data display
- Public reference: https://www.affectui.com/components/inference-trace
- License of the reference: Pro public docs; source not used

## When to use

- Showing where the time of one request to a local model went – loading, prefill, decode and streaming
- A local AI app, a model playground or a dev tool that runs open-weight models with Ollama, llama.cpp, MLX or LM Studio
- Comparing quantizations or machines by time to first token and tokens per second

## When not to use

- Many requests or a whole agent run with tool calls – use Trace Waterfall
- Checking which model fits the machine before it runs – use Model Fit
- Downloading a model – use Model Pull

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `model` | `{ name: string; detail?: string; icon?: ReactNode }` | – | The model: its name, a detail line (quantization, machine) and the maker's logo |
| `steps` | `TraceStep[]` | – | The steps: id, label, start and end in ms, and optionally detail and kind (load, tokenize, prefill, cache, decode, stream, other) |
| `now` | `number` | – | Ms since the request started – running steps reach up to it, the badge counts with it |
| `span` | `number` | – | Length of the time axis in ms – keeps the scale still while the request runs |
| `firstToken` | `number` | – | When the first token came, in ms – draws the dashed line and the first value below |
| `tokens` | `number` | – | Tokens generated so far |
| `speed` | `number` | – | Tokens per second |
| `title` | `string` | `"Inference trace"` | Read to screen readers as the section's name |
| `className` | `string` | – | Extra class on the outer element |

## Keyboard

- No keyboard table in the public docs.

## Accessibility

- The badge is a polite live region, so screen readers hear Generating and Done – not every millisecond
- Every step reads its name, its detail and how long it took or that it is still running; the bars and gridlines are hidden from screen readers
- The first token, speed and tokens are plain text below the chart
- Nothing is told by color alone: the names, durations and the badge carry it too

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
