# Tabs

**Layer:** content. Adapts only to its own width, never the window. See [How components compose](../composition.md).

Switch between panels with Tabs, TabsList, TabsTrigger and TabsContent. Arrow keys move between tabs and show the tab they land on.

- **underline** (default): sections of a page. When the tabs don't fit their slot the row scrolls sideways and fades at the end that has more tabs behind it. Tabs are 48px tall on touch screens.
- **segmented**: views of the same data (table or chart). It shares its shape with ToggleGroup.

## Shared rules
- Behaviour, focus handling, keyboard support and ARIA come from Base UI. Styling comes only from this library: no part accepts `className` or `style`.
- Touch screens get 48px targets automatically; text inputs use 16px text on phones, so iOS does not zoom in.
