# ActionBar

**Layer:** frame. Adapts to the window. See [How components compose](../composition.md).

The buttons that finish a task page: Save, Submit, Cancel. Put the primary action last.

- **Phones:** sticks to the bottom of the screen, above the navigation bar, with full-width buttons side by side, so the main action is always within thumb reach while the form scrolls.
- **From medium up:** a right-aligned row under the content.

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

- A page with an ActionBar is a task: leave out AppShell's `primaryAction` there, so only one primary action shows.
- Dialogs have their own footer (DialogFooter), which stacks on phones the same way.
