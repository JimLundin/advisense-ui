// What an app could reasonably put in each place of the library that takes other parts or free text. Drawn by tests/slots.mjs.
// The function runs in the test page: A is the library, h is React.createElement.

export function scenes(A, h) {
  const off = () => {};
  const b = (props, label) => h(A.Button, { onClick: off, ...props }, label);
  const menu = (trigger) => h(A.DropdownMenu, null, h(A.DropdownMenuTrigger, { render: trigger }), h(A.DropdownMenuContent, null, h(A.DropdownMenuItem, null, "Rename")));
  const select = () => h(A.Select, { defaultValue: "All units" }, h(A.SelectTrigger, { "aria-label": "Unit" }), h(A.SelectContent, null, h(A.SelectItem, { value: "All units" }, "All units")));
  const mic = () => h(A.Dictation, { onStart: async () => {}, onStop: async () => "", onDiscard: off, getLevel: () => 0.5 });
  const views = (labels) => h(A.ToggleGroup, { defaultValue: [labels[0]], "aria-label": "View" }, labels.map((l) => h(A.ToggleGroupItem, { key: l, value: l }, l)));
  const ghost = (icon, label) => b({ variant: "ghost", icon, "aria-label": label });
  const f = (...parts) => h(React.Fragment, null, ...parts);

  /** Controls, for every place that takes actions. */
  const controls = {
    filled: () => b({}, "Approve"),
    small: () => b({ size: "sm", variant: "secondary" }, "Export"),
    "small filled": () => b({ size: "sm" }, "Approve"),
    large: () => b({ size: "lg" }, "Approve"),
    icon: () => ghost("search", "Search"),
    "small icon": () => b({ variant: "ghost", size: "sm", icon: "more_vert", "aria-label": "More" }),
    icons: () => f(ghost("search", "Search"), ghost("notifications", "News"), h(A.Avatar, { name: "Anna Lindqvist", size: "sm" })),
    pair: () => f(b({ variant: "secondary" }, "Discard"), b({}, "Save changes")),
    three: () => f(b({ variant: "ghost" }, "Preview"), b({ variant: "secondary" }, "Save draft"), b({}, "Send for approval")),
    mixed: () => f(b({ variant: "secondary", size: "sm" }, "Talk"), b({ variant: "ghost" }, "Other work")),
    "long label": () => b({ icon: "send" }, "Send the assessment to the whole committee for approval"),
    loading: () => b({ loading: true }, "Saving"),
    disabled: () => b({ disabled: true }, "Approve"),
    menu: () => menu(b({ variant: "secondary", iconAfter: "expand_more" }, "More actions")),
    joined: () => h(A.ButtonGroup, { label: "Quarter" }, b({ variant: "secondary" }, "Previous"), b({ variant: "secondary" }, "Next")),
    toggles: () => views(["Talk", "Other work"]),
    "many toggles": () => views(["Everything", "Mine", "Overdue", "Waiting for others"]),
    toggle: () => h(A.Toggle, null, "Show archived"),
    switch: () => h(A.Switch, { label: "Follow" }),
    "bare switch": () => h(A.Switch, { "aria-label": "Follow" }),
    checkbox: () => h(A.Checkbox, { label: "Include closed" }),
    link: () => h(A.Link, { href: "#a" }, "See all"),
    arrow: () => h(A.Link, { href: "#a", variant: "arrow" }, "Read the report"),
    "link and button": () => f(h(A.Link, { href: "#a" }, "See all"), b({ size: "sm" }, "New")),
    status: () => h(A.Status, { level: "high" }),
    "status and button": () => f(h(A.Status, { level: "high" }), b({ size: "sm", variant: "secondary" }, "Change")),
    tag: () => h(A.Tag, null, "Draft"),
    words: () => h(A.Text, null, "Saved 2 minutes ago"),
    "words and button": () => f(h("div", { role: "status" }, h(A.Text, null, "Starting the live voice, one moment")), b({ size: "sm", variant: "secondary" }, "Stop")),
    "plain words": () => "Saved 2 minutes ago",
    "empty place and button": () => f(h("div", { role: "status" }), b({ size: "sm", variant: "secondary" }, "Talk")),
    select,
    input: () => h(A.Input, { icon: "search", "aria-label": "Search", placeholder: "Search" }),
    avatar: () => h(A.Avatar, { name: "Anna Lindqvist" }),
    avatars: () => h(A.AvatarGroup, null, h(A.Avatar, { name: "Anna Lindqvist" }), h(A.Avatar, { name: "Erik Holm" })),
    copy: () => h(A.CopyButton, { value: "a" }),
    spinner: () => h(A.Spinner, { label: "Working" }),
    date: () => h(A.DatePicker, { "aria-label": "Date" }),
    tooltip: () => h(A.Tooltip, null, h(A.TooltipTrigger, { render: ghost("info", "Info") }), h(A.TooltipContent, null, "x")),
  };
  const withMic = { ...controls, microphone: mic };
  const without = (group, ...names) => Object.fromEntries(Object.entries(group).filter(([name]) => !names.includes(name)));
  const some = (...names) => Object.fromEntries(names.map((name) => [name, withMic[name]]));
  /** On the line of a message box there is room for one or two small things. */
  const inBar = { ...some("filled", "small", "small filled", "icon", "small icon", "mixed", "toggle", "copy", "tooltip", "spinner", "disabled", "loading", "microphone"),
  two: () => f(ghost("attach_file", "Attach"), ghost("tune", "Settings")) };
  /** In the frame of a text field: a unit, a sign or a small button. */
  const inField = { ...some("small", "icon", "small icon", "copy", "tooltip", "spinner", "status", "plain words", "toggle", "filled", "large"),
  two: () => f(ghost("mic", "Speak"), ghost("tune", "Settings")),
  unit: () => "SEK",
  site: () => "https://" };
  /** What stands before or after a line of text. */
  const signs = {
    icon: () => h(A.Icon, { name: "mail" }),
    "small avatar": () => h(A.Avatar, { name: "Anna Lindqvist", size: "sm" }),
    avatar: () => h(A.Avatar, { name: "Anna Lindqvist" }),
    "large avatar": () => h(A.Avatar, { name: "Anna Lindqvist", size: "lg" }),
    dot: () => h(A.StatusDot, { level: "high" }), status: () => h(A.Status, { level: "high" }), pill: () => h(A.Status, { level: "medium", pill: true }), tag: () => h(A.Tag, null, "Draft"),
    "long tag": () => h(A.Tag, null, "Waiting for the outsourcing committee"),
    spinner: () => h(A.Spinner, { label: "Working" }),
    words: () => "12",
    line: () => h(A.Sparkline, { summary: "x", values: [1, 3, 2] }), avatars: controls.avatars,
    two: () => f(h(A.Tag, null, "AML"), h(A.Status, { level: "low" })),
  };
  /** Text of every length. */
  const texts = {
    short: "Risk", usual: "Outsourcing register", long: "The annual assessment of critical and important functions that are outsourced to a cloud provider outside the European Union",
    word: "Informationssicherheitsbeauftragtenstellvertretung", address: "https://nordicbank.example/outsourcing/2026/contracts-in-force/cloud-hosting.pdf",
  };
  /** Blocks and text, for every place that takes content. */
  const blocks = {
    words: () => "The contract ends in March 2027.", "long word": () => texts.address, paragraph: () => h(A.Text, null, texts.long), button: controls.filled, tag: controls.tag, pair: () => f(h(A.Text, null, "One"), h(A.Text, null, "Two")),
    facts: () => h(A.Facts, { items: [{ label: "To", value: "lars.holm@nordicbank.example" }, { label: "Status", value: h(A.Status, { level: "high" }) }, { label: "Owner", value: h(A.Stack, { direction: "row", gap: "xs" }, h(A.Avatar, { name: "Anna Lindqvist", size: "sm" }), "Anna Lindqvist") }, { label: "Change", value: b({ size: "sm", variant: "secondary" }, "Change") }] }),
    list: () => h(A.List, { label: "L" }, h(A.ListItem, { title: "Cloud hosting", description: "Skagen Pension", icon: "mail", onClick: off, meta: "2027 / 03 / 05" }), h(A.ListItem, { title: "Payments", actions: b({ size: "sm", variant: "ghost", icon: "close", "aria-label": "Remove" }) })),
    field: () => h(A.Field, { label: "Owner", description: "Who answers for it" }, h(A.Input, null)),
    alert: () => h(A.Alert, { title: "Assessment overdue", tone: "error", onDismiss: off, actions: b({ size: "sm", variant: "secondary" }, "Open") }, "It was due three weeks ago."),
    code: () => h(A.CodeBlock, { title: "a.json", code: '{"folder":"Nordic Bank/Outsourcing/2026/contracts-that-are-in-force"}' }),
    table: () => h(A.Table, { variant: "data", getRowId: (r) => r.a, data: [{ a: "Payments", b: "12" }], columns: [{ key: "a", header: "Team" }, { key: "b", header: "Weeks" }] }),
    chart: () => h(A.Chart, { type: "bar", summary: "x", xKey: "m", series: [{ key: "a", label: "Loss" }], data: [{ m: "Jan", a: 3 }, { m: "Feb", a: 5 }] }),
    empty: () => h(A.Empty, { icon: "inbox", title: "Nothing here", description: "New alerts show here.", actions: b({ size: "sm" }, "Add") }),
    question: () => h(A.Question, { title: "Send it?", onAnswer: off, options: [{ value: "n", label: "Don’t send" }, { value: "y", label: "Send", accent: true }] }),
    section: () => h(A.Section, { title: "Details", actions: controls.small() }, h(A.Text, null, "Text")),
    tabs: () => h(A.Tabs, { defaultValue: "a" }, h(A.TabsList, null, h(A.TabsTrigger, { value: "a" }, "Details"), h(A.TabsTrigger, { value: "b" }, "Controls and tests")), h(A.TabsContent, { value: "a" }, "Text")),
    grid: () => h(A.Grid, { tile: "sm" }, h(A.Stat, { label: "Open", value: "1,284" }), h(A.Stat, { label: "New", value: "12" })),
    checks: () => h(A.CheckboxGroup, { defaultValue: [] }, h(A.Checkbox, { value: "a", label: "Cloud" }), h(A.Checkbox, { value: "b", label: "Payments", description: "Swift and cards" })),
    files: () => h(A.Attachment, { name: "Outsourcing-register-2027-final-version.pdf", description: "48 kB", onRemove: off }),
    activity: () => h(A.Activity, { label: "Comparing the contracts", since: new Date(), actions: b({ size: "sm", variant: "secondary" }, "Stop") }),
    timeline: () => h(A.Timeline, null, h(A.TimelineItem, { title: "Read the contracts", state: "done" }), h(A.TimelineItem, { title: "Compare", state: "running" })),
    plan: () => h(A.Plan, { label: "Plan", steps: [{ title: "Read the contracts", state: "done" }, { title: "Compare" }] }),
    skeleton: () => h(A.Skeleton, null),
    citation: () => h(A.Text, null, "Seen in the log", h(A.Citation, { sources: [{ number: 2, title: "Sign-in log" }] }), "."),
    markdown: () => h(A.Markdown, { text: "Two things:\n\n- One\n- Two" }),
  };

  const title = "Outsourcing register", description = "Every contract with a provider.";
  const text = () => h(A.Text, null, "Text under it.");
  const each = (group, draw) => Object.entries(group).map(([name, make]) => [name, () => draw(typeof make === "function" ? make() : make)]);
  /** The places: how each is drawn with one of the contents in it. */
  const places = {
    "Section actions": each(controls, (c) => h(A.Section, { title, actions: c }, text())),
    "Section actions, described": each(controls, (c) => h(A.Section, { title, description, actions: c, surface: "none" }, text())),
    "Section content": each(blocks, (c) => h(A.Section, { title }, c)),
    "Page actions": each(controls, (c) => h(A.Page, { title, actions: c }, text())),
    "Alert actions": each(controls, (c) => h(A.Alert, { title: "Assessment overdue", actions: c, onDismiss: off }, "It was due three weeks ago.")),
    "Alert actions, title only": each(controls, (c) => h(A.Alert, { title: "Assessment overdue", actions: c })),
    "Alert content": each(blocks, (c) => h(A.Alert, { title }, c)),
    /* Four long options are wider than a row on the smallest phone. */
    "ListItem actions": each(without(controls, "many toggles"), (c) => h(A.List, null, h(A.ListItem, { title, description, onClick: off, actions: c }))),
    "ListItem actions, one line": each(without(controls, "many toggles"), (c) => h(A.List, null, h(A.ListItem, { title, actions: c }))),
    "ListItem leading": each(signs, (c) => h(A.List, null, h(A.ListItem, { title, description, onClick: off, leading: c }), h(A.ListItem, { title, leading: c }))),
    "ListItem trailing": each(signs, (c) => h(A.List, null, h(A.ListItem, { title, description, onClick: off, meta: "2027 / 03 / 05", trailing: c }), h(A.ListItem, { title, trailing: c }))),
    "Entry actions": each(controls, (c) => h(A.Entry, { leading: h(A.Avatar, { name: "Anna Lindqvist" }), title: "Anna Lindqvist", meta: "10:04", actions: c }, "Looks right to me.")),
    "Entry leading": each(signs, (c) => h(A.Entry, { leading: c, title: "Anna Lindqvist", meta: "10:04" }, "Looks right to me.")),
    "ListItem meta": each({ age: () => h(A.Age, { date: Date.now() - 18e6 }) }, (c) => h(A.List, null, h(A.ListItem, { title, description, onClick: off, meta: c }), h(A.ListItem, { title, meta: "5 h" }))),
    "Entry content": each(blocks, (c) => h(A.Entry, { leading: h(A.Avatar, { name: "Anna Lindqvist" }), title: "Anna Lindqvist", busy: true }, c)),
    "Message actions": each(controls, (c) => h(A.Message, { title, meta: "10:04", actions: c }, "Three contracts have no exit plan.")),
    "Message actions, own": each(controls, (c) => h(A.Message, { title, own: true, meta: "10:04", actions: c }, "Which contracts?")),
    "Message content": each(blocks, (c) => h(A.Message, { title }, c)),
    "Message content, own": each(blocks, (c) => h(A.Message, { title, own: true }, c)),
    "Activity actions": each(controls, (c) => h(A.Activity, { label: "Comparing the contracts", description: "Contract-cloud.pdf", since: new Date(), actions: c })),
    "Activity actions, opens": each(controls, (c) => h(A.Activity, { label: "Compared the contracts", state: "done", seconds: 65, defaultOpen: true, actions: c }, text())),
    "Activity content": each(blocks, (c) => h(A.Activity, { label: "Compared the contracts", state: "done", seconds: 65, defaultOpen: true }, c)),
    /* What stands on the line of a timeline is as wide as a sign. */
    "TimelineItem leading": each(without(signs, "long tag"), (c) => h(A.Timeline, null, h(A.TimelineItem, { title, meta: "10:04", leading: c }, "Said"), h(A.TimelineItem, { title, leading: c }))),
    "TimelineItem content": each(blocks, (c) => h(A.Timeline, null, h(A.TimelineItem, { title }, c), h(A.TimelineItem, { title }))),
    "TimelineItem details": each(blocks, (c) => h(A.Timeline, null, h(A.TimelineItem, { title, state: "done", details: c, defaultOpen: true }), h(A.TimelineItem, { title }))),
    "Plan details": each(blocks, (c) => h(A.Plan, { label: "Plan", steps: [{ title, state: "done", details: c }, { title: "Compare" }] })),
    "Question content": each(blocks, (c) => h(A.Question, { title: "Send this to Erik Hansen?", description, onAnswer: off, options: [{ value: "n", label: "Don’t send" }, { value: "y", label: "Send", accent: true }] }, c)),
    "Question content, over the bar": each(blocks, (c) => h(A.Page, null, h(A.Question, { title: "Send this to Erik Hansen?", onAnswer: off, options: [{ value: "n", label: "Don’t send" }, { value: "y", label: "Send" }] }, c), h(A.MessageBar, { label: "Reply", onSend: off, actionsAfter: mic() }))),
    "Question actions": each(withMic, (c) => h(A.Question, { title: "Which period?", onAnswer: off, actions: c })),
    "Textarea actions": each(withMic, (c) => h(A.Textarea, { "aria-label": "Note", rows: 2, actions: c })),
    "InputGroup end": each(inField, (c) => h(A.InputGroup, null, h(A.InputGroupInput, { "aria-label": "Amount" }), h(A.InputGroupAddon, { align: "end" }, c))),
    "InputGroup start": each(without(inField, "plain words"), (c) => h(A.InputGroup, null, h(A.InputGroupAddon, null, c), h(A.InputGroupInput, { "aria-label": "Amount" }))),
    "InputGroup sign": each(Object.fromEntries(["icon", "small avatar", "dot", "status", "tag", "spinner", "words"].map((name) => [name, signs[name]])), (c) => h(A.InputGroup, null, h(A.InputGroupAddon, null, c), h(A.InputGroupInput, { "aria-label": "Amount" }), h(A.InputGroupAddon, { align: "end" }, c))),
    "Field content": each({ ...controls, checks: blocks.checks }, (c) => h(A.Field, { label: "Owner", description }, c)),
    "Toolbar filter": each(controls, (c) => h(A.Toolbar, { label: "Filter", search: controls.input(), actions: controls.small() }, c, select())),
    "Toolbar actions": each(controls, (c) => h(A.Toolbar, { label: "Filter", search: controls.input(), actions: c }, select())),
    "Toolbar search": each(some("input", "select", "words", "spinner"), (c) => h(A.Toolbar, { label: "Filter", search: c }, select())),
    "Empty actions": each(controls, (c) => h(A.Empty, { icon: "inbox", title: "Nothing here", description, actions: c })),
    "InfoPanel actions": each(controls, (c) => h(A.InfoPanel, { title, actions: c }, "Text")),
    "InfoPanel content": each(blocks, (c) => h(A.InfoPanel, { title }, c)),
    "FileDiff actions": each(controls, (c) => h(A.FileDiff, { diff: "--- a/src/date.ts\n+++ b/src/date.ts\n@@ -1 +1 @@\n-a\n+b", actions: c })),
    "ActionBar": each(controls, (c) => h(A.Page, { title }, text(), h(A.ActionBar, null, c))),
    "MessageBar actions": each(without(inBar, "microphone"), (c) => h(A.Page, null, h(A.MessageBar, { label: "Reply to Nordic Bank", onSend: off, actions: c }))),
    "MessageBar actionsAfter": each(inBar, (c) => h(A.Page, null, h(A.MessageBar, { label: "Reply to Nordic Bank", onSend: off, actionsAfter: c }))),
    "MessageBar actionsAbove": each(without(controls, "large", "avatar", "avatars"), (c) => h(A.Page, null, h(A.MessageBar, { label: "Reply to Nordic Bank", onSend: off, actionsAfter: mic(), actionsAbove: c }))),
    "MessageBar actionsAbove, written": each(without(controls, "large", "avatar", "avatars"), (c) => h(A.Page, null, h(A.MessageBar, { label: "Reply to Nordic Bank", value: "Not yet", onSend: off, actions: ghost("attach_file", "Attach"), actionsAfter: mic(), actionsAbove: c }))),
    "MessageBar attachments": each({ one: blocks.files,
    two: () => f(h(A.Attachment, { name: "a.pdf", onRemove: off }), h(A.Attachment, { name: "Outsourcing-register-2027.pdf", description: "48 kB", onRemove: off })),
    going: () => h(A.Attachment, { name: "a.pdf", progress: 40, onRemove: off }),
    failed: () => h(A.Attachment, { name: "a.zip", error: "This type of file is not accepted.", onRemove: off }),
    bare: () => h(A.Attachment, { name: "a.pdf" }) }, (c) => h(A.Page, null, h(A.MessageBar, { label: "Reply", onSend: off, actions: ghost("attach_file", "Attach"), attachments: c }))),
    "DataTable actions": each(controls, (c) => h(A.DataTable, { getRowId: (r) => r.a, searchPlaceholder: "Search", actions: c, columns: [{ accessorKey: "a", header: "Team" }], data: [{ a: "Payments" }] })),
    "DataTable selection actions": each(controls, (c) => h(A.DataTable, { getRowId: (r) => r.a, selectable: true, defaultSelectedIds: ["Payments"], selectedIds: ["Payments"], onSelectionChange: off,
    selectionActions: () => c, columns: [{ accessorKey: "a", header: "Team" }], data: [{ a: "Payments" }] })),
    "DataTable row actions": each(controls, (c) => h(A.DataTable, { getRowId: (r) => r.a, selectable: true, columns: [{ accessorKey: "a", header: "Team" }, { id: "c", header: "Actions", enableSorting: false, meta: { actions: true }, cell: () => c }], data: [{ a: "Payments", b: "12" }] })),
    "Table cell": each({ ...controls, ...signs }, (c) => h(A.Table, { variant: "data", getRowId: (r) => r.a, data: [{ a: "Payments" }], columns: [{ key: "a", header: "Team" }, { key: "b", header: "Value", render: () => c }] })),
    "Table total": each({ ...controls, ...signs }, (c) => h(A.Table, { variant: "data", getRowId: (r) => r.a, data: [{ a: "Payments", b: "12" }], columns: [{ key: "a", header: "Team" }, { key: "b", header: "Value", total: c }] })),
    "Facts value": each({ ...controls, ...signs }, (c) => h(A.Facts, { items: [{ label: "Before", value: "Text" }, { label: "Value", value: c }, { label: "After", value: "Text" }] })),
    "Facts change": each({ line: signs.line, status: controls.status }, (c) => h(A.Facts, { items: [{ label: "Before", value: "Text" }, { label: "Value", before: c, value: c }, { label: "After", value: "Text" }] })),
    "Stat content": each({ line: signs.line,
    meter: () => h(A.Meter, { label: "Used", value: 40 }), button: controls.small, link: controls.arrow, status: controls.status }, (c) => h(A.Grid, { tile: "sm" }, h(A.Stat, { label: "Open", value: "1,284" }, c), h(A.Stat, { label: "New", value: "12", delta: "+4", trend: "up", accent: true }, c))),
    "Board trailing": each(signs, (c) => h(A.Board, { label: "Work", onMove: off, columns: [{ id: "a", label: "To do" }, { id: "b", label: "Done" }], items: [{ id: "1", column: "a", title, description, meta: "2027 / 03 / 05", trailing: c, href: "#a" }, { id: "2", column: "b", title, trailing: c }] })),
    "Stack row": each(controls, (c) => h(A.Stack, { direction: "row", gap: "xs" }, c, h(A.Text, null, "Text"), b({ variant: "secondary" }, "Next"))),
    "Stack column": each(controls, (c) => h(A.Stack, null, c, text())),
    "Accordion content": each(blocks, (c) => h(A.Accordion, { defaultValue: ["a"] }, h(A.AccordionItem, { value: "a" }, h(A.AccordionTrigger, null, title), h(A.AccordionContent, null, c)), h(A.AccordionItem, { value: "b" }, h(A.AccordionTrigger, null, title)))),
    "Columns side": each(blocks, (c) => h(A.Columns, { side: c }, text())),
    "Free text": Object.entries(texts).flatMap(([name, s]) => Object.entries({
      Alert: () => h(A.Alert, { title: s, onDismiss: off, actions: b({ size: "sm" }, "Open") }, s),
      Section: () => h(A.Section, { title: s, description: s, actions: controls.small() }, s),
      "Section, h": () => h(A.Section, { title: s, surface: "none", actions: controls.pair() }),
      List: () => h(A.List, null, h(A.ListItem, { title: s, description: s, meta: "2027 / 03 / 05", icon: "mail", onClick: off, trailing: h(A.Tag, null, s) }), h(A.ListItem, { title: s, meta: s, selected: true, onClick: off })),
      Entry: () => h(A.Entry, { leading: signs.avatar(), title: s, meta: "10:04", actions: controls["small icon"]() }, s),
      Message: () => h(A.Message, { title: s, meta: s, own: true, attachments: h(A.Attachment, { name: s, description: s }) }, s),
      Activity: () => h(A.Activity, { label: s, description: s, seconds: 65, state: "done", actions: controls.small() }),
      Timeline: () => h(A.Timeline, null, h(A.TimelineItem, { title: s, meta: s, icon: "mail" }, s), h(A.TimelineItem, { title: s, state: "failed", details: s })),
      Plan: () => h(A.Plan, { label: s, seconds: 65, actions: controls.small(), steps: [{ title: s, state: "flagged", description: s, details: s }, { title: s, state: "failed" }] }),
      Question: () => h(A.Question, { title: s, description: s, onAnswer: off, options: [{ value: "a", label: s }, { value: "b", label: "Send", accent: true }] }),
      "Question rows": () => h(A.Question, { title: s, onAnswer: off, options: [{ value: "a", label: s, description: s, accent: true }, { value: "b", label: "Send", description: s }] }),
      "Question over the bar": () => h(A.Page, null, h(A.Question, { title: s, description: s, onAnswer: off, options: [{ value: "a", label: s, description: s, accent: true }, { value: "b", label: "Send", accent: true }] }), h(A.MessageBar, { label: s, onSend: off, actionsAfter: mic() })),
      "Question with one option over the bar": () => h(A.Page, null, h(A.Question, { title: s, onAnswer: off, options: [{ value: "a", label: s }] }), h(A.MessageBar, { label: s, onSend: off, actions: ghost("attach_file", "Attach"), actionsAfter: mic() })),
      "Question answered": () => h(A.Question, { title: s, answer: s }, text()),
      Answers: () => h(A.Page, null, h(A.MessageBar, { label: s, onSend: off, actionsAbove: h(A.Answers, { title: s, onAnswer: off, options: [{ value: "a", label: s }, { value: "b", label: "Send", accent: true }] }) })),
      "one Answer": () => h(A.Page, null, h(A.MessageBar, { label: s, onSend: off, actionsAfter: mic(), actionsAbove: h(A.Answers, { title: s, onAnswer: off, options: [{ value: "b", label: s, accent: true }] }) })),
      Facts: () => h(A.Facts, { items: [{ label: s, value: s }] }),
      Stat: () => h(A.Grid, { tile: "sm" }, h(A.Stat, { label: s, value: s, delta: s, trend: "up", description: s }), h(A.Stat, { label: "New", value: "12" })),
      Tile: () => h(A.Grid, null, h(A.Tile, { icon: "mail", title: s, description: s }), h(A.Tile, { icon: "mail", title: "Risk", accent: true })),
      Card: () => h(A.Card, { title: s, eyebrow: s, description: s, meta: s, tags: [s, "AML"], accent: true }),
      Tag: () => h(A.Stack, { direction: "row", gap: "xs" }, h(A.Tag, { onRemove: off }, s), h(A.Status, { level: "high" }, s), h(A.Status, { level: "high", pill: true }, s)),
      Button: () => h(A.Stack, null, b({ icon: "add" }, s), b({ size: "sm", iconAfter: "expand_more", variant: "secondary" }, s), h(A.Toggle, { icon: "add" }, s)),
      Buttons: () => h(A.ButtonGroup, { label: "x" }, b({ variant: "secondary" }, s), b({ variant: "secondary", icon: "expand_more", "aria-label": "More" })),
      Choice: () => h(A.Stack, null, h(A.Checkbox, { label: s, description: s }), h(A.Switch, { label: s }), h(A.RadioGroup, null, h(A.Radio, { value: "a", label: s, description: s }))),
      Field: () => h(A.Field, { label: s, description: s, error: s, optional: true }, h(A.Input, { defaultValue: s, icon: "search" })),
      Select: () => h(A.Select, { defaultValue: s }, h(A.SelectTrigger, { "aria-label": "x" }), h(A.SelectContent, null, h(A.SelectItem, { value: s }, s))),
      Progress: () => h(A.Stack, null, h(A.Progress, { label: s, value: 40, showValue: true }), h(A.Meter, { label: s, value: 40, showValue: true })),
      Steps: () => h(A.Steps, { label: s, step: 2, onStepChange: off, items: [s, s, "Team"].map((label) => ({ label })) }),
      Breadcrumb: () => h(A.Breadcrumb, { items: [{ label: s, href: "#a" }, { label: s, href: "#a" }, { label: s }] }),
      Attachment: () => h(A.Stack, { direction: "row", gap: "xs" }, h(A.Attachment, { name: s, description: s, onRemove: off }), h(A.Attachment, { name: s, error: s, surface: "none", onRemove: off })),
      FileUpload: () => h(A.FileUpload, { label: s, description: s, onFilesAdd: off, onRemove: off, files: [{ id: "a", name: s, progress: 40 }, { id: "b", name: s, error: s }] }),
      Empty: () => h(A.Empty, { icon: "inbox", title: s, description: s }),
      Accordion: () => h(A.Accordion, { defaultValue: ["a"] }, h(A.AccordionItem, { value: "a" }, h(A.AccordionTrigger, null, s), h(A.AccordionContent, null, s))),
      Collapsible: () => h(A.Collapsible, { defaultOpen: true }, h(A.CollapsibleTrigger, null, s), h(A.CollapsibleContent, null, s)),
      SideNav: () => h(A.SideNav, { sections: [{ title: s, items: [{ label: s, icon: "mail", href: "#a", current: true, count: 1284 }, { label: "Risk", href: "#a", count: 3 }] }] }),
      Page: () => h(A.Page, { title: s, eyebrow: s, description: s, breadcrumb: [{ label: s, href: "#a" }, { label: s }], actions: controls.pair() }),
      Board: () => h(A.Board, { label: "x", onMove: off, columns: [{ id: "a", label: s }, { id: "b", label: "Done" }], items: [{ id: "1", column: "a", title: s, description: s, meta: s, trailing: signs.status() }] }),
      Separator: () => h(A.Separator, { label: s }),
      Code: () => h(A.CodeBlock, { title: s, code: s }),
      Table: () => h(A.Table, { variant: "data", getRowId: (r) => r.a, data: [{ a: s, b: s }], columns: [{ key: "a", header: s }, { key: "b", header: "Weeks" }] }),
      "report table": () => h(A.Table, { variant: "report", caption: s, getRowId: (r) => r.a, data: [{ a: s, b: "2" }, { a: "x", b: "2" }], columns: [{ key: "a", header: "Team" }, { key: "b", header: s, numeric: true }] }),
      InfoPanel: () => h(A.InfoPanel, { title: s, eyebrow: s, meta: [s, "2027"] }, s),
      Fieldset: () => h(A.Fieldset, { legend: s, description: s }, h(A.Field, { label: "a" }, h(A.NumberField, null)), h(A.Field, { label: "b" }, h(A.Slider, { defaultValue: 4 }))),
      Diff: () => h(A.FileDiff, { name: s, diff: `--- a/${s}\n+++ b/${s}\n@@ -1 +1 @@\n-a\n+${s}`, actions: controls["small icon"]() }),
      Footer: () => h(A.Footer, { links: [{ label: s, href: "#a" }, { label: "Risk", href: "#a" }], tagline: s, cities: [s, "Oslo"] }),
      "columns, start": () => h(A.Columns, { sidePosition: "start", sideLabel: s, sideNote: "2 chosen", side: "x" }, s),
      "segmented tabs": () => h(A.Tabs, { variant: "segmented", defaultValue: "a" }, h(A.TabsList, null, h(A.TabsTrigger, { value: "a" }, s), h(A.TabsTrigger, { value: "b" }, "Risk")), h(A.TabsContent, { value: "a" }, s)),
      tabs: () => h(A.Tabs, { defaultValue: "a" }, h(A.TabsList, null, h(A.TabsTrigger, { value: "a" }, s), h(A.TabsTrigger, { value: "b" }, "Risk")), h(A.TabsContent, { value: "a" }, s)),
      Date: () => h(A.DateRangePicker, { "aria-label": "x", placeholder: s }),
    })
      /* Two joined buttons are never narrower than their longest words. One word of 40 letters is not a label for them. */
      .filter(([part]) => part !== "Buttons" || !["word", "address"].includes(name))
      .map(([part, make]) => [`${part}, ${name}`, make])),
  };

  /** What covers or frames the whole window. Each is drawn alone in one. */
  const dlg = (foot, size) => h(A.Dialog, { open: true }, h(A.DialogContent, { size }, h(A.DialogHeader, null, h(A.DialogTitle, null, texts.usual), h(A.DialogDescription, null, "Every contract with a provider.")), h(A.DialogBody, null, h(A.Text, null, "Text")), h(A.DialogFooter, null, foot)));
  const dlgC = (body) => h(A.Dialog, { open: true }, h(A.DialogContent, null, h(A.DialogHeader, null, h(A.DialogTitle, null, texts.usual)), h(A.DialogBody, null, body), h(A.DialogFooter, null, controls.pair())));
  const sh = (foot, side) => h(A.Sheet, { open: true, side }, h(A.SheetContent, null, h(A.DialogHeader, null, h(A.SheetTitle, null, texts.usual)), h(A.DialogBody, null, h(A.Text, null, "Text")), h(A.DialogFooter, null, foot)));
  const pop = (body) => h("div", { style: { padding: 8 } }, h(A.Popover, { open: true }, h(A.PopoverTrigger, { render: h(A.Button, { variant: "secondary" }, "Open") }), h(A.PopoverContent, { align: "start" }, body)));
  const alertD = (title, desc, ok) => h(A.AlertDialog, { open: true }, h(A.AlertDialogContent, null, h(A.DialogHeader, null, h(A.AlertDialogTitle, null, title), h(A.AlertDialogDescription, null, desc)), h(A.DialogFooter, null, h(A.AlertDialogCancel), h(A.AlertDialogAction, null, ok))));
  const openMenu = (s) => h("div", { style: { padding: 8 } }, h(A.DropdownMenu, { open: true }, h(A.DropdownMenuTrigger, { render: h(A.Button, { variant: "secondary" }, "Open") }), h(A.DropdownMenuContent, null, h(A.DropdownMenuGroup, { label: s }, h(A.DropdownMenuItem, { icon: "mail", shortcut: "⌘K" }, s), h(A.DropdownMenuItem, null, s), h(A.DropdownMenuCheckboxItem, { checked: true }, s), h(A.DropdownMenuItem, { destructive: true, icon: "delete" }, s)), h(A.DropdownMenuSeparator), h(A.DropdownMenuSub, null, h(A.DropdownMenuSubTrigger, { icon: "tune" }, s)))));
  const selO = (s) => h("div", { style: { padding: 8 } }, h(A.Select, { open: true, defaultValue: s }, h(A.SelectTrigger, { "aria-label": "x" }), h(A.SelectContent, null, h(A.SelectGroup, null, h(A.SelectLabel, null, s), h(A.SelectItem, { value: s }, s), h(A.SelectItem, { value: "b" }, "Other")))));
  const nav = [{ items: [{ label: "Overview", href: "#a", icon: "home", current: true, count: 3 }, { label: "Outsourcing register", href: "#b", icon: "list", count: 128 }, { label: "Reports", href: "#c", icon: "description" }, { label: "Settings", href: "#d", icon: "settings" }, { label: "Archive", href: "#e", icon: "archive" }, { label: "People", href: "#f", icon: "group" }] }];
  const shell = (props) => h(A.AppShell, { title: "Task app", navigation: nav, ...props }, h(A.Page, { title: "Overview" }, h(A.Text, null, "Text")));
  const items = [{ label: "Services", href: "#a", current: true }, { label: "Insights", href: "#b" }, { label: "Career", href: "#c" }];
  const screens = {
    "Dialog footer": each(controls, (m) => dlg(m)),
    "Dialog content": each(blocks, (m) => dlgC(m)),
    "Sheet footer": each(controls, (m) => sh(m)),
    "Popover content": each(blocks, (m) => pop(m)),
    "Popover controls": each(controls, (m) => pop(m)),
    "Dialog text": each(texts, (m) => h(A.Dialog, { open: true }, h(A.DialogContent, null, h(A.DialogHeader, null, h(A.DialogTitle, null, m), h(A.DialogDescription, null, m)), h(A.DialogBody, null, h(A.Text, null, m))))),
    "Alert dialog": each(texts, (m) => alertD(m, m, m.slice(0, 40))), Menu: each(texts, (m) => openMenu(m)), "Select open": each(texts, (m) => selO(m)),
    "Shell actions": each(controls, (m) => shell({ actions: m })),
    "Shell title": each(texts, (m) => shell({ title: m, actions: controls.icons() })),
    "Shell header": each(controls, (m) => h(A.AppShell, { navigation: nav, header: h(A.NavBar, { items, actions: m }) }, h(A.Page, { title: "Overview" }, h(A.Text, null, "x")))),
    "NavBar actions": each(controls, (m) => h("div", null, h(A.NavBar, { items, actions: m }), h(A.Page, { title: "x" }, "x"))),
    "Shell primary": each(texts, (m) => shell({ primaryAction: { label: m, icon: "add" }, actions: controls.icons() })),
    Split: Object.entries({ list: () => h(A.AppShell, { title: "T", navigation: nav }, h(A.SplitView, { onBack: () => {}, list: h(A.List, null, h(A.ListItem, { title: texts.usual,
    onClick: () => {}, selected: true }), h(A.ListItem, { title: texts.long,
    onClick: () => {}, meta: "2027-03-05" })) })),
    detail: () => h(A.AppShell, { title: "T", navigation: nav }, h(A.SplitView, { onBack: () => {}, list: h(A.List, null, h(A.ListItem, { title: texts.usual,
    onClick: () => {}, selected: true })), detail: h(A.Page, { title: texts.usual, actions: controls.pair() }, h(A.Text, null, texts.long)) })) }),
  };

  return { places, screens };
}
