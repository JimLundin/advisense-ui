# FileDiff

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

The code changes in one file: its name, how many lines came and went, and the lines. The header folds the lines away.

```tsx
<Stack gap="sm">
  {files.map((file) => <FileDiff key={file.filename} name={file.filename} diff={file.patch} />)}
</Stack>
```

- `diff` is unified diff text for **one file**: what `git diff` prints for it, or the `patch` field of a code host's API.
- **The library reads and draws the text. Fetching it, and the page around it, are the app's.**
- `name` is needed for a `patch`, which holds no name. Text from `git diff` has it.
- `actions` holds the file's own controls: a "Reviewed" Checkbox, a small Button. Pressing them does not fold the file.
- One FileDiff per file. In a list of many, start the long or generated ones closed with `defaultOpen={false}`.

**What it reads.** New, deleted, renamed, copied and binary files say what they are. In a changed line, the words that differ are marked. Added and removed lines carry a plus or a minus as well as a colour.

**What it never does is leave something out.** Text it can't read as a diff, such as a second file, is shown as it came. If the text ends too early, it says so. Hidden characters, and those that turn the reading direction, are written out (`‹U+202E›`), because they can make code look like something else. A file of more than 400 lines shows the first 400 and a button with the full number.

**Long lines wrap** at every width, so nothing scrolls sideways. In a narrow place there is one column of line numbers instead of two.

It does not colour the code by language, show two versions side by side, or take comments on a line.

## Parts and props

<!-- parts: FileDiff -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### FileDiff

The change to one file: its name, how many lines came and went, and the lines themselves, which the header folds
away. It reads and draws the text; fetching it, and the page around it, are the app's. Lines wrap, so nothing scrolls
sideways. Text it can't read as a diff is shown as it is, never left out.

| Prop | Type | |
| --- | --- | --- |
| `diff` (required) | `string` | The change to one file, as unified diff text: what `git diff` prints for it, or the `patch` of a code host. |
| `name` | `string` | The file's name. Needed only when the text does not have it (a `patch` starts at the first changed lines). |
| `titleAs` | `"h2" \| "h3" \| "h4"` | The heading element of the file's name. Default "h3": inside a titled Section. The look does not change. |
| `defaultOpen` | `boolean` | Whether the lines show from the start. Default true. |
| `open` | `boolean` | Whether the lines show, when the app decides it. |
| `onOpenChange` | `(open: boolean) => void` | Called when the header is pressed. |
| `actions` | `React.ReactNode` | The file's own controls, at the end of the header: a "Reviewed" Checkbox, a small Button. |

Also takes `id` and `data-` attributes.

<!-- /parts -->
