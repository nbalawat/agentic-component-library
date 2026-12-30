# Permission Request

An agent asks for one specific right – who, why and exactly what will happen – and you allow it once, for an hour or always; then it folds into one line with Revoke

- Slug: `permission-request`
- Section: Agents
- Public reference: https://www.affectui.com/components/permission-request
- License of the reference: Pro public docs; source not used

## When to use

- An agent hits an action it isn't allowed to do yet and asks for that one right – push to main, send emails, spend money
- Granting access for a while instead of forever: just once, for an hour, or always
- Anywhere people should see exactly what will happen – the files, recipients or amounts – before they say yes

## When not to use

- Setting up front how much an agent may do in general – use Autonomy Dial
- Reviewing a finished result before it goes out – use Approval Card or Agent Inbox
- Connecting a tool for the first time (OAuth) – that's the provider's consent screen

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `agent` | `{ name, model?, avatar? }` | – | Who asks – the avatar is a small mark, e.g. the model maker's logo; defaults to initials |
| `action` | `string` | – | What it wants to do, read after "wants to", e.g. "push to main" |
| `target` | `string` | – | Where, e.g. "acme/web" or "Stripe · live mode" – shown under the title with toolIcon |
| `toolIcon` | `ReactNode` | – | The tool's mark next to the target |
| `risk` | `"safe" \ | "risky" \ | "destructive"` |
| `reason` | `string` | – | The agent's own words on why it needs this |
| `preview` | `{ id, label, meta?, icon? }[]` | – | Exactly what will happen – files, recipients, amounts; meta is right-aligned, e.g. "+12 −4" |
| `previewTitle` | `string` | `"What will happen"` | Heading of the preview |
| `previewLimit` | `number` | `3` | Rows shown before "N more" |
| `scopes` | `("once" \ | "timed" \ | "always")[]` |
| `scope / defaultScope / onScopeChange` | `PermissionScope` | `"once"` | Controlled or uncontrolled choice of how long |
| `duration` | `number` | `60` | Minutes a timed grant holds |
| `decision / defaultDecision` | `PermissionDecision \ | null` |  |
| `onDecisionChange` | `(decision \ | null) => void` |  |
| `now` | `number` | `Date.now()` | The clock for the time left – without it the card ticks every second while a timed grant runs |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Enter: Allows, with the chosen scope – while the focus is in the card
- Esc: Denies
- ← / →: Picks how long

## Accessibility

- While it waits the card is a dialog labelled by its title ("Coder wants to push to main") and described by the reason
- How long is a radio group; the Allow button names the choice, e.g. "Allow for 1 hour"
- The decided line is a status, so screen readers announce "Allowed for 1 hour" or "Denied"

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
