# Alert

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

Inline message on the page's own ground, with a thin outline, an icon and a bold title. A bar in the status colour marks its leading edge. Optional body, action and dismiss.

| tone | bar | icon |
| --- | --- | --- |
| info | status-blue | info |
| success | status-green | check_circle |
| warning | status-yellow | warning |
| error | status-red | error |

- The title states what happened; the body says what to do next.
- Errors and warnings are announced immediately (`role="alert"`); info and success politely (`role="status"`).
- One action at most, shown as a small secondary Button beside the text, or under it when there is no room.
- When a dismissed alert held the focus, the focus stays in that part of the page, so the next Tab goes on from there.
