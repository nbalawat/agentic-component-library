# Response Stream

One agent answer through every state – words streaming in, stopped and continued from the exact word, failed and retried from there, done – with steer and queued messages

- Slug: `response-stream`
- Section: Agents
- Public reference: https://www.affectui.com/components/response-stream
- License of the reference: Pro public docs; source not used

## When to use

- An agent chat where the answer itself shows every state: writing, stopped, failed, done
- Letting people stop an answer, pick it up again from the exact word, or retry after an error without starting over
- Showing messages sent while it writes – a steer that bends the answer now, or a queued one that becomes the next answer

## When not to use

- The whole composer with model, mode and permissions – use Run Controls
- Only the thinking before an answer – use Thinking State

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `text` | `string` | – | The answer so far – keep appending while it streams. A trailing half word waits until it is whole; ``` fences become code blocks |
| `status` | `"streaming" \ | "stopped" \ | "failed" \ |
| `error` | `string` | – | What went wrong, in one sentence – shown when failed |
| `steer` | `ResponseSteer[]` | – | { id, text, kind: "steer" |
| `bends` | `ResponseBend[]` | – | { at, text? } – character offsets where a steer bent the answer; a quiet divider there |
| `agent` | `{ id, name, color? }` | `Assistant` | Who answers – the pixel mark is drawn from the id |
| `meta` | `{ tokens?, ms? }` | – | Time and tokens in the done footer |
| `onStop` | `() => void` | – | Stop button and Esc while it streams |
| `onContinue` | `() => void` | – | Continue after a stop – keep appending to the same text |
| `onRetry` | `() => void` | – | Retry after a failure – picks up from the text so far |
| `onDismiss` | `() => void` | – | Called once the stopped answer has faded out |
| `onRemoveSteer` | `(id: string) => void` | – | The × on a chip |
| `onCopy` | `(text: string) => void` | – | Copy in the done footer – the text is also put on the clipboard |
| `onRegenerate` | `() => void` | – | Regenerate in the done footer – the button shows only with it |
| `escToStop` | `boolean` | `true` | Esc stops a streaming answer, unless focus is in a text field |
| `className` | `string` | – | Extra class on the answer |

## Keyboard

- Esc: Stop the answer while it streams
- Tab: Move through the footer actions and the chips' remove buttons
- Enter / Space: Press Continue, Retry, Dismiss, Copy or Regenerate

## Accessibility

- New text is announced politely in whole sentences, never word by word
- Each status change – stopped, failed with its reason, finished – is announced once
- While it writes the answer is marked busy; the steer divider is a separator with what it was steered with

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
