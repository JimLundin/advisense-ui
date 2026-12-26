# ActionBar

**Layer:** content. Adapts to the Page (the slot) it is in, not the window. See [How components compose](../composition.md).

The buttons that finish a task page: Save, Submit, Cancel. Put the primary action last.

- **In a narrow Page (phones, narrow panes):** sticks to the bottom of the screen, above the navigation bar, with full-width buttons side by side, so the main action is always within thumb reach while the form scrolls.
- **From 600px of Page width up:** a right-aligned row under the content.

```tsx
<Page title="New risk" width="narrow">
  <Form>
    <Stack>
      <Field label="Title"><Input /></Field>
      <ActionBar>
        <Button variant="secondary">Cancel</Button>
        <Button type="submit">Save risk</Button>
      </ActionBar>
    </Stack>
  </Form>
</Page>
```

- A page with an ActionBar is a task: pass `null` as AppShell's `primaryAction` there, so only one primary action shows.
- Put it inside a Page. It reaches the Page's edges through the gutter the Page publishes; outside a Page it has no gutter to cross and simply fills its place.
- For a box to write in under a conversation, use [MessageBar](MessageBar.md).
- Dialogs have their own footer (DialogFooter), which stacks on phones the same way.

## Parts and props

<!-- parts: ActionBar -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### ActionBar

The actions that finish a task page (Save, Submit). In a narrow slot (a phone, a narrow pane) it sticks to the
bottom of the screen, above the navigation bar, with full-width buttons within thumb reach, and reaches the
slot's edges through the Page gutter; on a short screen (or a page zoomed in far) it stays at the end of the page. From container-medium up it is a right-aligned row under the content.
Put the primary action last. The buttons share the width; a status, a checkbox or words beside them keep their own.

Also takes `id` and `data-` attributes.

<!-- /parts -->
