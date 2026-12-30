# Breadcrumb

Where a page sits and the way back up – links with quiet separators, the current page last, a long middle folded into a … menu, long names shortened with the full one on hover

- Slug: `breadcrumb`
- Section: Navigation
- Public reference: https://www.affectui.com/components/breadcrumb
- License of the reference: Free public docs

## When to use

- Where a page sits in a hierarchy: workspace, agent, runs, the run
- Going back up several levels in one press – files and folders, a settings section, an issue in a project
- Deep trails: the middle folds into a … menu past maxItems, and on its own when the row gets narrow

## When not to use

- Moving between pages of one list – use the Pagination
- Switching between views on the same level – use the Segmented Control or tabs
- Steps of a flow the user goes through in order – use the Stepper Form
- Picking another workspace or project from the trail – put a Dropdown Menu on that crumb yourself

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `BreadcrumbItem[]` | – | From the top down; the last one is the page you are on – shown in ink, not a link, marked aria-current="page" |
| `items[].label` | `string` | – | The name. Long ones shorten with … at 200px and show in full on hover |
| `items[].href` | `string` | – | Makes the crumb a link |
| `items[].onClick` | `(event) => void` | – | Without href the crumb is a button; with href it runs first (call preventDefault to navigate with a router) |
| `items[].icon` | `ReactNode \ | HugeIcon` |  |
| `separator` | `"slash" \ | "chevron" \ | ReactNode` |
| `maxItems` | `number` | `4` | The most crumbs shown; past it the ones after the first fold into …, so the first and the last ones stay. A row too narrow folds more on its own |
| `aria-label` | `string` | `"Breadcrumb"` | Names the navigation landmark |
| `...nav props` | `ComponentProps<"nav">` | – | className, style, ref and the rest go to the <nav> |

## Keyboard

- Tab: Moves through the crumbs and the …
- Enter: Follows a crumb, or opens the folded ones
- ↓ / ↑: Moves through the folded crumbs; ↓ on the … opens them
- Home / End: The first or the last folded crumb
- Esc: Closes the folded crumbs and goes back to the …

## Accessibility

- A <nav> landmark named Breadcrumb around an ordered list, so screen readers hear the levels and their count
- The page you are on is marked aria-current="page" and isn't a link
- Separators are hidden from screen readers
- The … says how many crumbs it holds ("Show 2 more crumbs") and opens a real menu with aria-expanded; the focus moves in and comes back
- Each label gets dir="auto", so a name in another script reads the right way
- The ring shows only under keyboard focus (:focus-visible), never after a click

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
