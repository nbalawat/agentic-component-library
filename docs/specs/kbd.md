# Kbd

A key chip for shortcuts – one key or a combo in one chip, ⌘ on a Mac and Ctrl elsewhere from a single mod key, spelled out for screen readers

- Slug: `kbd`
- Section: Text
- Public reference: https://www.affectui.com/components/kbd
- License of the reference: Free public docs

## When to use

- The shortcut next to a menu item or command: Search ⌘K, Run ⌘↵
- A help sheet or settings page that lists the keyboard shortcuts
- A key named in running text: Press Esc to close
- The shortcut inside a tooltip or on a dark button (the chip follows the colors around it)

## When not to use

- A status or a count – use the Badge
- Code, a command or a file path – use inline <code>
- Something you click or remove – use the Button or the Tag Input
- On touch-only screens, where no one has a keyboard – leave the hint out there

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `keys` | `string \ | string[]` |  |
| `children` | `ReactNode` | – | Shown as one plain key when keys is left out. With neither, nothing renders |
| `size` | `"sm" \ | "md"` | `"sm"` |
| `platform` | `"mac" \ | "other"` |  |
| `...kbd props` | `ComponentProps<"kbd">` | – | className, title, ref and the rest go to the <kbd> |

## Keyboard

- No keyboard table in the public docs.

## Accessibility

- A real <kbd> element, read in place as part of the sentence
- The glyphs are hidden from screen readers; a visually hidden text spells the keys out – "Command Shift A", "Control Period"
- Not focusable and not interactive – the shortcut itself is handled by your app
- In Windows high-contrast mode the chip keeps a visible edge

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
