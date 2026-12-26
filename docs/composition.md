# How components compose

Every component in the library is seen in two ways. What it **adapts to** is the subject of the next section; what it is **built from** decides which folder it is in, see [What is built from what](#what-is-built-from-what).

By what it adapts to, a component belongs to one of three layers. The layer decides **what it adapts to** and **what it may contain**. Apps then build screens the same way every time, and adapting to the screen happens without anyone thinking about it.

## The three layers

| Layer | What it is | Adapts to | Members |
| --- | --- | --- | --- |
| **Frame** | The fixed parts of an app, one of each per screen. Typical, recognisable behaviour; always looks the same. | The **window**: the five size classes and `short`, `tall` | AppShell (top bar, bottom bar, rail, side column, primary action) |
| **Surfaces** | Things that float above the page: slide-ins, dialogs, popovers, menus, toasts. One shape each. | The **window** | Dialog, AlertDialog, Sheet, Popover, HoverCard, Tooltip, DropdownMenu, ContextMenu, Menubar, Command, Select and Combobox lists, DatePicker popups, Toaster |
| **Content** | Everything that goes *inside* a frame or a surface, including the page itself. | **Its own width, or the width of the slot it is in** (container queries or auto-fit), never the window | Page, Section, Columns, SplitView, Toolbar, Hero, ActionBar, NavBar, Footer, Button, ButtonGroup, Input, InputGroup, Form, Field, Select, Combobox, DatePicker, DateRangePicker, Card, Tile, Stat, Tag, Status, List, Entry, Message, MessageBar, Question, Answers, Activity, Plan, Timeline, Attachment, Markdown, Citation, CodeBlock, Facts, Table, DataTable, Chart, Sparkline, Matrix, NodeGraph, Dictation, Tabs, Accordion, Alert, Grid, Stack… |

Why the split matters: a content component can't know where it will be placed. A Table in the main column of a laptop has room; the same Table in a 360px SplitView pane does not. If it read the window it would get the second case wrong. So content components only ever ask *"how wide am I?"* and the frame is the only thing that asks *"how big is the screen?"*.

## What is built from what

The folders of `src/components` are the layers a component is built in. Each one is made from those below it.

| Folder | What is in it | May use |
| --- | --- | --- |
| `frame/` | What holds a whole screen: AppShell, NavBar | Everything below, and its own layer |
| `composed/` | Parts made from other parts: Dialog (Button), DataTable (Table, Input, Checkbox, Pagination), DatePicker (Popover, Button), CommandDialog (Dialog), FileDiff (Collapsible), MessageBar (Textarea, Button) | Base and its own layer |
| `base/` | Parts that do one thing: Button, Input, Table, Popover, Page | Other base parts as **marks** only: Icon, Logo, the type parts, Tag and Status, the spinner and its family, Breadcrumb |
| `src/*.ts` | Recipes, the lock, hooks, contexts, readers of text | No components |

- **A part that opens, closes, folds or is pressed is one of ours.** A composed part does not go to Base UI for something that a base part does already: a fix in Popover is then a fix in DatePicker. What it needs and our part lacks is added to our part, as a prop that is useful to an app too (`size="content"` on PopoverContent, `placement="top"` on DialogContent), or as a context the child reads (`PagesContext`, by which a Button is a page number, and `InBarContext`, by which a Textarea is the field of a MessageBar).
- **What draws the pressed thing can differ.** The box of a DatePicker is a component given as `render` to PopoverTrigger, as an app does it.
- `npm run check` fails for a part that uses a higher layer, for a base part built on another, for parts that use each other in a circle, and for a file in no layer.

## The rules

1. **Only the frame and surfaces read the window's width.** In code that means only they use the `adv:medium:`, `adv:expanded:`, `adv:large:`… variants, and `npm run check` names the files that may (AppShell, Dialog, Sheet, NavigationMenu, Toast). Everything else answers one of four questions:
   - *How wide am I?* The component declares itself a container (`adv:@container`) and uses the container sizes: `adv:@narrow:` (384px), `adv:@max-regular:` (576px), `adv:@wide:` (768px). Charts, which draw in SVG, read the same `--adv-container-narrow` token.
   - *How wide is my slot?* A **slot** is something that hands its content a width: a Page, a SplitView pane, a Hero band (`adv:@container/slot`). A Page picks its gutters, rhythm and title size with `adv:@medium/slot:` (600px) and `adv:@large/slot:` (1200px), and so do the parts that live in it (ActionBar, list rows). The same Page is right in the full window and in a 360px pane, and nothing has to tell it which.
   - *What height is left?* Only SplitView asks this. It measures what is above and below it in the window or in the panel that scrolls it (`useFillHeight`), so it fits under a banner or in a tab without being told.
   - *Does my content fit?* That depends on what the app put in, so the component measures itself with a hook from `src/measure.ts`: NavBar folds into its menu when its links stop fitting (`useFits`), and a row of Tabs fades at the end that has more behind it (`useScrollEdges`).

   The screen conditions `short` and `tall` (and `pointer-coarse`) describe the device, not a width, and no container can know them, so any component may use them.
2. **One scale for each kind of question.** Window sizes are the `breakpoint` and `condition` tokens; container sizes are the `container` tokens. Tailwind's defaults for both are removed, so there is no second set to reach for.
3. **Components compose through their public API only.** A component may render another public component (Alert renders a Button, AppShell renders SideNav and Button, DataTable renders Pagination). It never imports another component's internals, never styles another component's parts, and never relies on its markup. What two components share is a recipe in `src/recipes.ts`, not a private export. Two things every component shares live beside the recipes, in `src/provider.tsx`: the one link element (`Anchor`, `Pressable`), which goes through the app's router, and the library's own wording (`useStrings`). No component writes `<a>` or a fixed English label.
4. **A parent changes a child through context the child reads, never by reaching in.** ButtonGroup doesn't style its buttons: it provides a "joined" context and each Button styles its own corners. Combobox passes its anchor to its parts the same way, and a dialog or sheet tells a Form around its body and footer to pass its height on. AppShell and the list pane of a SplitView tell list rows that they reach the edges; everywhere else rows line up with the title. Such a context stops at a popup: every portal goes through `SurfacePortal` (`src/surface.tsx`), which starts these contexts afresh and carries over a theme pinned around the opener.
   One exception, on purpose: ActionBar, DialogFooter and AvatarGroup set the width or the ring of their direct children in CSS, because it holds for any child and says nothing about what is inside it.
   A child asks its surroundings the same way, without looking for them: a Form with a field at fault in a closed panel sends a request (`requestReveal`), and each panel around the field opens itself (`useReveal`).
   Anything that can be a trigger (`render={<Avatar …/>}`) forwards its ref and the props the trigger gives it.
5. **The frame publishes its insets on itself; nothing else guesses them.** AppShell sets `--adv-shell-top`, `--adv-shell-bottom` and `--adv-shell-safe-bottom` on its own element, in one block of `AppShell.tsx` that also decides which bar shows at which size. ActionBar and the back bar of a SplitView inherit them; Toaster draws at the end of `<body>`, above every dialog, so it measures them with a probe inside the shell, wherever in the app it is rendered. A custom header is measured. Nothing is set on the page root, so two shells, or a shell inside a frame, each get their own. A Page does the same one level down: it publishes its gutters as `--adv-gutter-left` and `--adv-gutter-right`, and ActionBar, MessageBar and SplitView read them; `--adv-gutter-block` is the room above and below. A SplitView tells the Page in its detail pane how tall it can be (`--adv-fill`), so a MessageBar stands at the foot of it. What the device covers at the sides (`--adv-edge-left`, `--adv-edge-right`) works the other way round: it starts at the page root, and a part that has made room for it (the rail, a Page, a dialog) sets it to 0 for what is inside. An outlined Section publishes its own padding the same way, and a column of Columns publishes none.
6. **Layout between components is a component too.** Apps don't write margins or breakpoints: Page spaces its children, Section frames one subject, Columns puts a side column beside the main one, after it or before it, Toolbar lines up filters, Grid places tiles at a minimum width and reflows by itself, Stack spaces a column or a row, and the bodies of tabs, accordions and dialogs space their blocks as a Page or a Section does (one recipe each: `rhythm`, `innerRhythm`; inside a box the box's space holds, also for tabs and columns in it). A part settles its own width: small ones are as wide as their content (`ownWidth`), and those that fill their place never shrink to nothing in a row. If a screen needs a layout these can't express, the layout is added here.
7. **One shape per surface.** Every floating surface uses the same recipes (`popup`, `overlaySurface`, `backdrop`): square, hairline, one shadow, the same way in and out ([Motion](motion.md)). Dialog and Sheet share their header, body and footer parts.

## How a screen is built

```
AdvisenseProvider             app-wide: the router's link, translations (optional)
AppShell                      frame: window → bottom bar / rail / side column, primary action
└─ Page  and / or  SplitView  Page: a slot, gutters and rhythm from its own width; SplitView: one pane or two from its own width (each a slot)
   ├─ Section / Columns       content layout: a titled part; a side column, below when narrow
   ├─ Toolbar                 content layout: search, filters and actions on one line
   ├─ Grid / Stack            content layout: reflows by its own width
   │  ├─ Stat, Tile, Card     content: change shape by their own width
   │  └─ Chart, Table         content: horizontal bars / stacked rows when narrow
   ├─ Field → Input / InputGroup / Combobox / DateRangePicker
   ├─ ActionBar               content: sticky above the bottom bar in a narrow Page, inline in a wide one
   └─ MessageBar              content: at the foot of its Page at every size, under a conversation
Dialog / Sheet / Popover      surfaces: window → bottom sheet or centred, same look everywhere
```

The same Tile is a tall square two-across on a phone and a wide row in a list on a desktop, and nobody wrote code for either: the Grid gave it a width and the Tile chose its shape from that width.

## Names

The same thing has the same name in every component, so what you learn from one holds for the next.

| Name | What it is |
| --- | --- |
| `title`, `description` | The heading of a part and the text under it |
| `titleAs` | The heading element of the title (`"h2"`), when the page outline needs another. The look stays |
| `label` | The name of a control, a link, a group of items or a region. In a part with no visible name, it is the accessible name |
| `actions` | A place for Buttons and other controls. Always elements, never a description of a button |
| `items` | A list of plain objects with a `label` |
| `data`, `getRowId`, `selectedIds` | The rows of a table, the id of a row and the ids of the selected ones |
| `value`, `page`, `sort`, `search`, `open` with `onValueChange`, `onPageChange`, `onSortChange`, `onSearchChange`, `onOpenChange` | A state the app can own. The handler has the name of the state and gets its new value, not an event |
| `onClick`, `href` | Called on a press; makes it a link |
| `level` | A rating or status: `critical`, `high`, `medium`, `low`, `info` |
| `loading`, `busy` | Content or the answer to a press is on its way; the thing shown is being worked on right now |
| `variant`, `size`, `tone`, `accent` | Looks to choose from: the shape, how large, which colour, and the one that stands out |
| `emptyText`, `placeholder` | Shown when a list has nothing to show; shown in an empty box or pane |

Booleans are off unless set, so the one that hides something says so (`hideClose`). Names from the web and from the libraries underneath stay as they are there: `onChange` on Input and Textarea with an event, `legend` on Fieldset, `src` on Avatar, `accessorKey` in the columns of DataTable.

## Checking a change

- A new or changed component says in its guide which layer it is in.
- Run `npm run reference` after changing a prop or its comment: it writes the list at the end of the guide.
- Run `npm test`. `npm run check` fails if a guide does not list a part or prop as the source has it, if anything outside the frame and surfaces uses a window width variant, uses a window width unit (`vw`), repeats a run of classes that another file has, writes a plain `<a>`, a raw `z-index` or a raw duration, or re-exports a Base UI part outside the lock, and the browser checks open every demo view at 15 sizes and every content component in narrow slots. See [Checks](engineering.md#checks).
- `npm run demo` and open the device lab to see the change at every size.
