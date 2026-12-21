# Alert

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

Inline message with a status dot and a bold title, optional body, action and dismiss.

| tone | ground | dot |
| --- | --- | --- |
| info | light-blue | status-blue |
| success | light-green | status-green |
| warning | surface-subtle | status-yellow |
| error | surface with a status-red outline | status-red |

- The title states what happened; the body says what to do next.
- Errors and warnings are announced immediately (`role="alert"`); info and success politely (`role="status"`).
- One action at most, shown as a small secondary Button.
