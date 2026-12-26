# Tabs

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

Switch between panels with Tabs, TabsList, TabsTrigger and TabsContent. Arrow keys move between tabs and show the tab they land on.

- **underline** (default): sections of a page. When the tabs don't fit their slot the row scrolls sideways and fades at the end that has more tabs behind it. The chosen tab is brought into view, also when the page opens on it. Tabs are 48px tall on touch screens.
- **segmented**: views of the same data (table or chart). It shares its shape with ToggleGroup.
- Blocks in a TabsContent are spaced as in a Page (or as in the Section or dialog around the tabs), so several Sections need no Stack. Loose text stays one paragraph.
- Every panel stays mounted while it is hidden, so what was typed in one tab is there when the person returns. Give a TabsContent `keepMounted={false}` when its content is costly and holds nothing to lose. In a Form, fields in hidden tabs are validated and submitted too; a failed submit opens the tab with the first field at fault.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.

## Parts and props

<!-- parts: Tabs TabsList TabsTrigger TabsContent -->
<!-- Generated from src by npm run reference. Edit the comments there. -->

### Tabs

Tabs: arrow keys move between tabs and show the tab they land on; each tab owns a panel. Compose TabsList, TabsTrigger and TabsContent.

| Prop | Type | |
| --- | --- | --- |
| `variant` | `"underline" \| "segmented"` | "underline" (default) for page sections; "segmented" for switching views of the same data. |

Also takes the props of Base UI's `Tabs.Root`.

### TabsList

The row of tabs. Give it an aria-label. When the tabs don't fit their slot the row scrolls sideways and fades at
the end that has more tabs behind it. The chosen tab is always brought into view.

Also takes the props of Base UI's `Tabs.List`.

### TabsTrigger

One tab. `value` links it to the TabsContent with the same value.

Also takes the props of Base UI's `Tabs.Tab`.

### TabsContent

The panel shown for the tab with the same value. Blocks in it are spaced as in a Page, or as in the Section or dialog the tabs are in. It stays mounted while hidden, so what was typed in it is kept; `keepMounted={false}` opts out.

Also takes the props of Base UI's `Tabs.Panel`.

<!-- /parts -->
