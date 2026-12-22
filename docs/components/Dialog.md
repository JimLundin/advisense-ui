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
