# Scroll Area

A box that scrolls the browser's own way with a slim scrollbar of its own – it shows on hover and while scrolling, with a draggable thumb, both directions and soft fades

- Slug: `scroll-area`
- Section: Data display
- Public reference: https://www.affectui.com/components/scroll-area
- License of the reference: Free public docs

## When to use

- A list, log or panel with a fixed height inside a card: sources, steps, messages, a run's output
- A row that is wider than its card – attached files, chips, tabs – scrolled sideways
- Anywhere the browser's thick scrollbar would look out of place, but scrolling should stay exactly as people know it

## When not to use

- The page itself – let the window scroll with its own bar
- A long table with sorting and selection – use the Data Table, which brings its own scroller
- Code – the Code Block scrolls its own lines
- Panes the user should size – use Resizable and put a Scroll Area inside each pane

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `orientation` | `"vertical" \ | "horizontal" \ | "both"` |
| `type` | `"hover" \ | "scroll" \ | "always"` |
| `fade` | `boolean` | `false` | Soft fades at the edges where there is more to scroll; they shrink as you reach an end |
| `maxHeight` | `number \ | string` |  |
| `viewportRef` | `Ref<HTMLDivElement>` | – | The element that scrolls – for scrollTo, scrollTop or an IntersectionObserver root |
| `onScroll` | `UIEventHandler<HTMLDivElement>` | – | Fires on the element that scrolls |
| `aria-label` | `string` | – | Names the scrolling region for screen readers (or aria-labelledby) |
| `...div props` | `ComponentProps<"div">` | – | className, style, id, ref … go to the outer box |

## Keyboard

- Tab: Reaches the box, but only while it has something to scroll
- ↑ / ↓ / ← / →: Scroll a little – the browser's own keys
- Page Up / Page Down / Space: Scroll a page
- Home / End: Jump to the start or the end

## Accessibility

- Scrolling stays the browser's own – wheel, trackpad, touch, keyboard, find-in-page and scroll-into-view all work, nothing is hijacked
- The box becomes a Tab stop only while it overflows, so keyboard users can scroll content that has no controls; when it has a name it is a region
- The drawn bar is hidden from screen readers – it only shows where you are
- The focus ring is drawn inside the box (offset −2px), so a card's edge never cuts it; only on keyboard focus

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
