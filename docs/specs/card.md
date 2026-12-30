# Card

The card every screen is built from – header with title, quiet line and an action, content and a footer, the whole card a click target and a gray fill when selected

- Slug: `card`
- Section: Cards
- Public reference: https://www.affectui.com/components/card
- License of the reference: Free public docs

## When to use

- A self-contained thing on a page: an agent, a project, an integration, a plan – with its name, a line about it and an action
- A settings group: its title and note on top, the fields inside, Save in the footer
- A grid or list of things to open – interactive, with a link as the title
- A small set of choices shown as cards – interactive and selected, with aria-pressed on the title's button

## When not to use

- A floating panel on top of the page – use the Popover or the Dialog
- Rows of a long list – plain rows with hairlines between them read faster than a stack of cards
- Only a line between groups – use the Separator
- One of the purpose-built cards: Approval Card, Decision Card, Project Card – they come with their behavior

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `Card · as` | `"div" \ | "section" \ | "article" \ |
| `Card · interactive` | `boolean` | – | The whole card is a click target: it lifts on hover and a link or button in the title stretches over the card. Other buttons and links inside stay clickable on their own |
| `Card · selected` | `boolean` | – | Shown as picked: a gray fill and a firmer edge, no colored ring. Say it to screen readers too – aria-pressed or aria-current on the title's button or link |
| `CardHeader · title` | `ReactNode` | – | The title, in an h3 by default. A link or button here makes an interactive card clickable |
| `CardHeader · description` | `ReactNode` | – | A quiet line or two under the title |
| `CardHeader · icon` | `ReactNode` | – | Something small at the start – an icon, a logo, an agent's mark or a tile with one |
| `CardHeader · action` | `ReactNode` | – | At the end of the title line, centred on it: an icon button, a menu, a badge |
| `CardHeader · titleAs` | `"h2" \ | "h3" \ | "h4" \ |
| `CardHeader · children` | `ReactNode` | – | Anything more under the title and description, e.g. a row of badges |
| `CardContent` | `ComponentProps<"div">` | – | The card's body – any content |
| `CardFooter` | `ComponentProps<"div">` | – | A row at the bottom in quiet 12.5px text, on the gray tray under the card. Status or meta on the start; give the first button marginInlineStart: auto to push the buttons to the end. Put it directly inside Card |
| `...props` | `ComponentProps<"div">` | – | className, style, id, ref, onClick and the rest go to each part's element |

## Keyboard

- Tab: An interactive card is reached through the link or button in its title – the ring goes around the whole card – then through the other buttons inside
- Enter: Opens the title's link or presses its button
- Space: Presses the title's button

## Accessibility

- The title is a real heading (h3 by default), so screen-reader users can jump from card to card
- Interactive cards keep one click target – a link or button in the title – instead of a clickable <div>, so it's announced with its name and works from the keyboard
- Buttons inside an interactive card stay separate targets above the stretched title; don't nest a second link that does the same thing
- Selected is shown with a gray fill and edge, not color – say it with aria-pressed or aria-current as well
- In Windows high-contrast mode the card keeps a visible edge, and a selected card a highlighted one

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
