# Dialog and AlertDialog

**Layer:** surface. Adapts to the window. See [How components compose](../composition.md).

A modal surface over a scrim. Focus is trapped inside it and returned to the trigger when it closes.

**One component, two shapes.** On phones it is a bottom sheet across the full width, with its buttons stacked full-width. From the medium size class (600px) up it is a centred dialog with the buttons on the right.

```tsx
<Dialog>
  <DialogTrigger render={<Button>Submit</Button>} />
  <DialogContent size="md">
    <DialogHeader><DialogTitle>Submit assessment?</DialogTitle><DialogDescription>…</DialogDescription></DialogHeader>
    <DialogBody>…</DialogBody>
    <DialogFooter><DialogClose render={<Button variant="secondary" />}>Cancel</DialogClose><Button>Submit</Button></DialogFooter>
  </DialogContent>
</Dialog>
```

- A press on the scrim closes the dialog. With a list, menu or calendar open in the dialog, the first press closes only that, so nothing typed is lost by accident.
- Sizes: `sm` 400px, `md` 520px (default) and `lg` 720px.
- **AlertDialog** is for confirmations that must be answered (deletes, irreversible submits). It has no close corner and does not close on an outside click.
- DialogHeader, DialogBody and DialogFooter are shared by Dialog, AlertDialog and Sheet.
- Blocks in a DialogBody are spaced as in a Section, so fields need no Stack. Loose text stays one paragraph.

- A dialog with a title and description but no `DialogBody` keeps 24px between the text and the buttons.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.

## A form in a dialog

Put the Form around the body and the footer. The body scrolls and the footer with the submit button stays in view. Sheet and AlertDialog work the same way.

```tsx
<DialogContent>
  <Form onSubmit={save}>
    <DialogHeader><DialogTitle>Edit client</DialogTitle></DialogHeader>
    <DialogBody><Field label="Name"><Input name="name" /></Field></DialogBody>
    <DialogFooter><Button type="submit">Save</Button></DialogFooter>
  </Form>
</DialogContent>
```

## Parts and props

<!-- parts: Dialog DialogTrigger DialogContent DialogHeader DialogTitle DialogDescription DialogBody DialogFooter DialogClose AlertDialog AlertDialogTrigger AlertDialogContent AlertDialogTitle AlertDialogDescription AlertDialogCancel AlertDialogAction -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Dialog

Root. A press on the backdrop closes the dialog, unless a list, menu or calendar was open in it: that press closes only the popup.

Also takes the props of Base UI's `Dialog.Root`.

### DialogTrigger

Opens the dialog. Pass `render={<Button …/>}` to use one of our buttons as the trigger.

Also takes the props of Base UI's `Dialog.Trigger`.

### DialogContent

The modal surface: square, flat, over a scrim; focus is trapped and returned.

| Prop | Type | |
| --- | --- | --- |
| `size` | `"sm" \| "md" \| "lg"` | Width: "sm" 400px, "md" 520px (default), "lg" 720px. |
| `hideClose` | `boolean` | Hides the corner close button (for dialogs that must be answered). |

Also takes the props of Base UI's `Dialog.Popup`.

### DialogHeader

Title row of a dialog or sheet: title and description stacked.

### DialogTitle

The dialog's title, and its accessible name. Every dialog needs one.

Also takes the props of Base UI's `Dialog.Title`.

### DialogDescription

One or two lines under the title; screen readers read it when the dialog opens.

Also takes the props of Base UI's `Dialog.Description`.

### DialogBody

Scrollable body of a dialog or sheet. Blocks in it are spaced as in a Section.

### DialogFooter

Action row: buttons right-aligned, primary last. It keeps 24px above itself, whether a body or only the header comes before it.

### DialogClose

Closes the dialog. Pass `render={<Button …/>}`.

Also takes the props of Base UI's `Dialog.Close`.

### AlertDialog

Root of a dialog that must be answered. A press outside does not close it.

Also takes the props of Base UI's `AlertDialog.Root`.

### AlertDialogTrigger

Opens the dialog. Pass `render={<Button …/>}`.

Also takes the props of Base UI's `AlertDialog.Trigger`.

### AlertDialogContent

A dialog that interrupts to confirm a consequential action. No corner close: the person must choose.

Also takes the props of Base UI's `AlertDialog.Popup`.

### AlertDialogTitle

The question, and the dialog's accessible name.

Also takes the props of Base UI's `AlertDialog.Title`.

### AlertDialogDescription

What happens if the person goes on.

Also takes the props of Base UI's `AlertDialog.Description`.

### AlertDialogCancel

Secondary button that closes the alert dialog.

### AlertDialogAction

Primary button that runs the action, then closes.

| Prop | Type | |
| --- | --- | --- |
| `onClick` | `() => void` | Runs the action. The dialog closes by itself. |

<!-- /parts -->
