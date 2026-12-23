# FileUpload

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

Adds files, by choosing them or by dropping them on it, and shows how far each has come.

```tsx
<FileUpload label="Add documents" description="PDF or Word, up to 20 MB" accept=".pdf,.docx" multiple
  files={files} onFilesAdd={(added) => added.forEach(send)} onRemove={(id) => remove(id)} />
```

- **The app sends the files and keeps the list.** `onFilesAdd` gives the browser's own `File` objects. Put each in `files` at once, with `progress` while it is on its way, and take `progress` away when it has arrived.
- **Say what is accepted before it goes wrong,** in `description`. `accept` limits the file window only. A dropped file can be of any type and size, so check it and answer with an `error` that says what to do instead. It is read to screen readers at once.
- A failed file stays in the list with its `error` until the person removes it.
- Several files can be on their way at once. The rest of the page stays usable meanwhile.
- In a Form it stands under its own heading in a [Section](Section.md) or [Fieldset](Field.md). It is no form field: the app adds the files to what it sends.

**Use something else** for files that only are to be read: a [List](List.md) with `icon="description"`. For one file in a conversation, use an attach button in the [MessageBar](MessageBar.md).

## Parts and props

<!-- parts: FileUpload -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### FileUpload

Adds files by choosing or dropping them, and shows how far each has come.

| Prop | Type | |
| --- | --- | --- |
| `label` (required) | `string` | What to add: "Add documents". |
| `description` | `string` | What is accepted: "PDF or Word, up to 20 MB". |
| `accept` | `string` | File types, as in an HTML file input: ".pdf,.docx". The file window offers only these; a dropped file can be of any type, so the app checks it and answers with `error`. |
| `multiple` | `boolean` | Allows several files at once. |
| `onFilesAdd` (required) | `(files: File[]) => void` | Called with the files a person chose or dropped. The app sends them and keeps `files`. |
| `files` | `UploadedFile[]` | The files that are there or on their way. |
| `onRemove` | `(id: string) => void` | Shows a remove button on each file; called with its id. |

Also takes `id` and `data-` attributes.

### Type UploadedFile

A file in the list of a FileUpload.

| Prop | Type | |
| --- | --- | --- |
| `id` (required) | `string` | Stable id, given to `onRemove`. |
| `name` (required) | `string` | File name with its ending. |
| `description` | `string` | One quiet line: the size, or who added it. |
| `progress` | `number` | 0 to 100 while it is on its way. Leave it out when it has arrived. |
| `error` | `string` | Why it did not arrive. |

<!-- /parts -->
