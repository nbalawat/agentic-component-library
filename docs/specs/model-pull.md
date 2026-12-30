# Model Pull

A local model downloading like ollama pull, only calmer – each layer fills its own bar with speed and time left, then the digests are checked and it loads until Ready

- Slug: `model-pull`
- Section: Data display
- Public reference: https://www.affectui.com/components/model-pull
- License of the reference: Pro public docs; source not used

## When to use

- Downloading a local, open-weight model – like ollama pull or LM Studio – and showing every layer as it comes in
- The whole way from download to a model you can use: pull, check the digests, load into memory, ready
- A desktop app, an installer or a model library page that pulls models onto someone's machine

## When not to use

- Deciding which model fits the machine before downloading – use Model Fit
- Picking one model to chat with – use Model Picker
- A single file upload or download with one bar – a plain progress bar is enough

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `model` | `{ name: string; detail?: string; icon?: ReactNode }` | – | The model: its name, an optional detail before the size (a tag or quantization) and the maker's logo |
| `layers` | `PullLayer[]` | – | The layers: id, label, size and done in bytes, and optionally part (a tag like "1 of 3"), kind, digest and status |
| `phase` | `"pulling" \ | "verifying" \ | "loading" \ |
| `speed` | `number` | – | Download speed in bytes per second, shown while pulling |
| `eta` | `number` | – | Seconds left, shown while pulling |
| `loaded` | `number` | – | How much is loaded into memory, 0–1, while loading |
| `error` | `string` | `"Download stopped"` | What went wrong, shown when failed |
| `onRun` | `() => void` | – | Shows a Run button once the model is ready |
| `onRetry` | `() => void` | – | Shows a Retry button when the pull failed |
| `title` | `string` | `"Model pull"` | Read to screen readers as the section's name |
| `className` | `string` | – | Extra class on the outer element |

## Keyboard

- Tab: Moves to the Run or Retry button
- Enter / Space: Runs the model or retries the pull

## Accessibility

- The badge is a polite live region, so screen readers hear Pulling, Verifying, Loading and Ready as they change – not every percent
- Every layer reads its name, how far it is and whether it is checked; the bars and icons are hidden from screen readers
- The steps are a list with the current one marked aria-current="step"
- State is never told by color alone: the badge, the size text and the marks carry it too

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
