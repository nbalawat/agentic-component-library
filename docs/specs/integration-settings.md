# Integration Settings

Settings card for a connected service – on/off switch, API key, validated site address, time zone and a save bar

- Slug: `integration-settings`
- Section: Inputs
- Public reference: https://www.affectui.com/components/integration-settings
- License of the reference: Pro public docs; source not used

## When to use

- The settings of one connected service – a store, an ad account, a data source
- Forms that should only save when someone confirms, with a clear way to discard

## When not to use

- Long settings pages with many sections – split them into separate cards or pages

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `string` | – | Name of the service |
| `logo` | `ReactNode` | – | Logo in the white tile |
| `count` | `number` | – | Small number next to the name |
| `meta` | `string` | – | Line under the name; switching off shows a paused note instead |
| `defaultValues` | `Partial<IntegrationValues>` | – | enabled, siteUrl, timeZone and apiKey to start with |
| `siteHint` | `string` | – | Helper text under the address field |
| `timeZones` | `string[]` | – | Choices in the time zone picker |
| `onGenerateKey` | `() => string \ | Promise<string>` |  |
| `onSave` | `(values) => void \ | Promise<void>` |  |
| `onToggle` | `(enabled: boolean) => void` | – | Called when the switch changes |

## Keyboard

- Space: Toggle the switch
- Tab: Move through the key actions, the address and the time zone
- Escape: Close the time zone picker

## Accessibility

- The toggle is a real switch; the address field reports invalid input and points to its hint
- A new key is announced together with the reminder to copy it

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
