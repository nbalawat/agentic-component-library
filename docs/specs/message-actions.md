# Message Actions

The quiet bar under an AI message – copy turns into a check, regenerate spins and unfolds a version switcher, thumbs pop and ask why, read aloud becomes a tiny equalizer

- Slug: `message-actions`
- Section: Chat
- Public reference: https://www.affectui.com/components/message-actions
- License of the reference: Free public docs

## When to use

- Under every assistant message in a chat – copy, try again, rate and listen without leaving the conversation
- Wherever a model can answer more than once and people should be able to flip between the answers
- When you collect feedback on answers and want a reason, not just a thumb

## When not to use

- Under the user's own messages – edit and delete fit there better than regenerate and rating
- For a long list of actions – keep it to the four; put the rest in a menu
- When the answer is still streaming – show a stop button instead and bring the bar in once it is done

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `text` | `string` | – | The message text – Copy writes it to the clipboard, and an uncontrolled read aloud is timed by its length |
| `actions` | `MessageActionKey[]` | `["copy", "regenerate", "feedback", "speak"]` | Which actions to show and in what order. feedback is the thumbs up and down |
| `versions` | `number \ | string[]` | `1` |
| `version` | `number` | – | Controlled version, 0-based |
| `defaultVersion` | `number` | `newest` | Starting version when uncontrolled. Uncontrolled, the switcher jumps to a version as soon as it is added |
| `onVersionChange` | `(index: number) => void` | – | Called with the version picked in the switcher |
| `onCopy` | `(text?: string) => void` | – | Called after Copy, with text |
| `onRegenerate` | `() => void` | – | Called when Regenerate is pressed – add a version to versions and it shows up in the switcher |
| `regenerating` | `boolean` | `false` | Keeps the arrow spinning and the bar lit while a new version is written |
| `onFeedback` | `(kind: "up" \ | "down" \ | null, reason?: string) => void` |
| `reasons` | `string[]` | `Not accurate, Too long, Didn't follow instructions, Other` | Quick reasons in the feedback row. "Other" unfolds a small text field whose words are sent as the reason |
| `onSpeak` | `(playing: boolean) => void` | – | Called with true when Read aloud starts and false when it stops |
| `speaking` | `boolean` | – | Controlled playing state – tie it to your speech player. Without it the bar plays for speakDuration and stops on its own |
| `speakDuration` | `number` | `from text, at least 2600` | How long an uncontrolled read aloud plays, in ms |
| `quiet` | `boolean` | `true` | Faded until the message (an ancestor with data-ui-message) or the bar is hovered or focused. Touch screens always show it fully |
| `label` | `string` | `"Message actions"` | Accessible name of the bar |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Tab: Through the actions, the version arrows and – when it is open – the reasons and Send
- Enter / Space: Presses an action, picks or drops a reason, sends
- Enter: In the "Other" text field: sends
- Esc: Closes the feedback row and puts focus back on thumbs down

## Accessibility

- Each action is a button with its own name; the thumbs and Read aloud are toggle buttons with aria-pressed, thumbs down has aria-expanded for the feedback row
- Tooltips repeat the button names, so they are hidden from screen readers; they also show on keyboard focus
- Copied, the version you switched to, Reading aloud and Thanks are announced through a polite live region
- The version arrows are disabled at either end, and the count is read as "Version 2 of 3"
- While closed, the feedback row is inert – nothing hidden can be focused

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
