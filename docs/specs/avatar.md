# Avatar

A person's picture or initials on a soft color of their own – rounded squares for workspaces, an agent's pixel mark, a status dot and an overlapping group ending in +N

- Slug: `avatar`
- Section: Data display
- Public reference: https://www.affectui.com/components/avatar
- License of the reference: Free public docs

## When to use

- A person next to their name: comments, members, assignees, the account menu
- A workspace, team or org – shape="square" with its initial or logo
- An AI agent – kind="agent" draws its own pixel mark in its color, twinkling while it works
- Who is on something, in little space – AvatarGroup overlaps them and ends in +N

## When not to use

- A status on its own, without a person – use the Badge
- A tool or app logo inside text – use an inline icon, like Tool Call Card does
- Picking people – use the Tag Input or a Combobox, with an avatar in each option

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `string` | – | Who it is – the initials (first and last word), the accessible name and the color come from it. Left out: a person outline on gray |
| `src` | `string` | – | The picture. The initials show while it loads and stay when it fails to load |
| `size` | `20 \ | 24 \ | 32 \ |
| `shape` | `"circle" \ | "square"` | `"circle" (agents: "square")` |
| `status` | `"online" \ | "away" \ | "busy"` |
| `kind` | `"person" \ | "agent"` | `"person"` |
| `seed` | `string` | `name` | What the color and an agent's pattern are made from – pass a stable id so a rename keeps them |
| `color` | `string` | `blue` | agent: the mark's color – use the same color the agent has elsewhere |
| `working` | `boolean` | – | agent: the squares twinkle in a diagonal wave while it works |
| `...span props` | `ComponentProps<"span">` | – | className, style, title, aria-label, aria-hidden, ref and the rest go to the outer <span> |
| `AvatarGroup max` | `number` | `4` | How many show before the rest becomes +N (99+ above 99) |
| `AvatarGroup size` | `20 \ | 24 \ | 32 \ |
| `AvatarGroup total` | `number` | – | How many there are in all, when you pass only the first few – +N counts from it |

## Keyboard

- No keyboard table in the public docs.

## Accessibility

- With a name it is an image named after the person (role="img"), plus the status – "Jonas Weber, away"
- Next to the written name, pass aria-hidden so screen readers don't say the name twice; without a name it is hidden on its own
- The picture itself has an empty alt – the name is on the avatar, never read twice
- AvatarGroup is a group: give it an aria-label like "9 reviewers"; +N reads "5 more"
- The status color is never the only signal – it is part of the accessible name

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
