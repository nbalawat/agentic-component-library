# AI Answer

Streamed answer with source cards, citation chips that preview their source, copy, regenerate, feedback and follow-ups

- Slug: `ai-answer`
- Section: Chat
- Public reference: https://www.affectui.com/components/ai-answer
- License of the reference: Pro public docs; source not used

## When to use

- Answers from an assistant that searched your docs, the web or connected tools and should show where each claim comes from
- Research, support or knowledge-base products where people need to check the source before they act

## When not to use

- Casual chat without sources – a plain message bubble is lighter
- Long documents or code – the answer is made for a few paragraphs and lists

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `question` | `string` | – | Shown as the title above the sources |
| `sources` | `AnswerSource[]` | – | Each { title, name, href?, icon?, snippet? }; name is the short label on the citation chip |
| `answer` | `string` | – | Blank lines make paragraphs, lines starting with "- " a list, **bold**, [1] or [1,3] cite sources (1-based). It may grow while streaming; a different text starts over |
| `streaming` | `boolean` | `false` | More text is still coming from your model – keeps the cursor going once it has caught up |
| `animate` | `boolean` | `true` | Stream the text in; false shows it at once |
| `speed` | `number` | `38` | Words per second while streaming in |
| `followUps` | `string[]` | – | Related questions shown below the finished answer |
| `onFollowUp` | `(question: string) => void` | – | A follow-up was clicked |
| `onRegenerate` | `() => void` | – | Regenerate was clicked – the answer streams in again; pass a new answer to replace it |
| `onStop` | `() => void` | – | Stop was clicked while writing – cancel your request here |
| `onFeedback` | `(value: "up" \ | "down", reason?: string) => void` |  |
| `feedbackReasons` | `string[]` | `["Not accurate", "Wrong source", "Too long", "Out of date"]` | Reasons offered after a thumbs down |
| `onCopy` | `(text: string) => void` | – | Called with the copied text: the answer without markup plus a numbered source list |
| `framed` | `boolean` | `false` | Puts the answer on its own white card in a gray tray. Off, it has no background, shadow or padding and takes on the thread, panel or sheet it sits in |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Tab: Moves through source cards, citation chips, follow-ups and actions
- Esc: Closes the source preview of the focused chip

## Accessibility

- Citation chips are buttons named after their sources; the preview is a tooltip linked to the chip
- The answer is marked busy while it streams, so screen readers read it once it's complete
- Copy, feedback and status changes are announced in a polite live region

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
