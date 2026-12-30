# Dropzone

Drag files in and watch them upload – fanning documents, colored type badges, progress with time left, errors with retry

- Slug: `dropzone`
- Section: Inputs
- Public reference: https://www.affectui.com/components/dropzone
- License of the reference: Pro public docs; source not used

## When to use

- Uploading documents, images or media – attachments, imports, asset libraries, onboarding
- Several files at once, where people want to see what's done, what's still running and what failed

## When not to use

- A single avatar or logo – a simple picker with a preview is lighter
- Huge uploads that run in the background for minutes – show them in a separate transfer panel

## Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `accept` | `string[]` | – | Allowed extensions, e.g. [".pdf", ".png"]; any file when left out. Other files get a row with an error |
| `maxSize` | `number` | `25 MB` | Largest file in bytes; bigger files get a "Too large" row |
| `onUpload` | `(file: File, onProgress: (p: number) => void) => Promise<void>` | – | Uploads one file and reports progress from 0 to 1; reject to mark it as failed (the message is shown, Retry calls it again). Simulated when left out |
| `onChange` | `(items: UploadItem[]) => void` | – | Every change of the list: { id, name, size, status, progress, error?, file? } |
| `hint` | `string` | – | Text under the title; defaults to the accepted types and the size limit |
| `autoplay` | `boolean` | `false` | Plays a sample drop of four files – for previews and landing pages |
| `className` | `string` | – | Extra class on the root |

## Keyboard

- Tab: Reaches the drop area, then Retry and Remove in every row
- ↵: On the drop area: opens the file picker (Space works too)

## Accessibility

- The drop area is a button that opens the file picker, described by the accepted types and size
- Every row has a progress bar with its value; Retry and Remove are named after the file
- Finished, failed and rejected files are announced in a polite live region

## Checklist

- [ ] Spec recorded from public docs
- [x] Implemented as owned code
- [x] Gallery example
- [x] Tests
