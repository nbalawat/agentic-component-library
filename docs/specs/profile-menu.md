# Profile Menu

Account card with the signed-in user, menu actions and profile setup progress

- Slug: `profile-menu`
- Section: Navigation
- Public reference: https://www.affectui.com/components/profile-menu
- License of the reference: Free public docs

## When to use

- The dropdown behind the avatar in an app header
- Nudging people to finish their profile, right next to the account actions

## When not to use

- Long menus with nested levels – use a full dropdown menu with submenus
- Long onboarding flows with many steps – use a checklist like the Setup Guide instead

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `string` | – | Name of the signed-in user |
| `email` | `string` | – | Email under the name, cut off with an ellipsis when long |
| `avatar` | `ReactNode` | – | Replaces the default avatar, e.g. an <img> |
| `items` | `ProfileMenuItem[]` | – | Actions with label, icon, optional badge and onSelect |
| `setup` | `ProfileSetup` | – | Profile setup progress: done, total, the next step and onContinue – leave empty to hide |
| `className` | `string` | – | Extra class on the card |

## Keyboard

- Tab: Move into the menu
- ↑ / ↓: Move between the actions
- Home / End: Jump to the first or last action
- Enter / Space: Run the focused action

## Accessibility

- Actions are buttons in a menu role, so screen readers announce them as menu items
- The setup bar is a progressbar with its percentage as value

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
