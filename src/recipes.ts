/**
 * Shared style recipes. Every pattern used by more than one component is defined here, once.
 * Components compose these; they never restate them. Values come from the generated theme
 * (tokens/tokens.json), so nothing here holds a raw colour, font or size.
 */

/** Joins class names, skipping falsy values. Internal: components do not accept outside classes. */
export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

/** Keyboard focus: 2px focus-ring outline, offset 2px. On every interactive element. */
export const focusRing =
  "adv:outline-none adv:focus-visible:outline-solid adv:focus-visible:outline-2 adv:focus-visible:outline-offset-2 adv:focus-visible:outline-focus-ring";

/**
 * The same outline drawn inside the edge. For a focusable element that is itself an accent ground (the current
 * navigation link, a selected row, an accent tile): its ring takes the ground's black, so it must sit on the ground,
 * not on the page around it, which is black in the dark theme. It sits 2px in from the edge, not on it: a black ring
 * touching a black page reads as the ground shrinking, not as a ring.
 */
export const focusRingInset =
  "adv:outline-none adv:focus-visible:outline-solid adv:focus-visible:outline-2 adv:focus-visible:-outline-offset-4 adv:focus-visible:outline-focus-ring";

/** The ring of a text-entry box: on the border, no offset. */
export const focusRingControl = "adv:outline-none adv:focus-visible:outline-solid adv:focus-visible:outline-2 adv:focus-visible:outline-offset-0 adv:focus-visible:outline-focus-ring";
/** The same ring on a frame whose input has the focus (InputGroup, Combobox, NumberField, a Textarea with actions). */
export const focusRingGroup = "adv:outline-none adv:has-[:is(input,textarea):focus-visible]:outline-solid adv:has-[:is(input,textarea):focus-visible]:outline-2 adv:has-[:is(input,textarea):focus-visible]:outline-offset-0 adv:has-[:is(input,textarea):focus-visible]:outline-focus-ring";
/** The standard ring on a part that wraps the focused element (the slider thumb around its hidden input). */
export const focusRingWithin = "adv:has-[:focus-visible]:outline-solid adv:has-[:focus-visible]:outline-2 adv:has-[:focus-visible]:outline-offset-2 adv:has-[:focus-visible]:outline-focus-ring";
/** The ring just inside the edge of a surface that fills its place (a toast). */
export const focusRingEdge = "adv:outline-none adv:focus-visible:outline-solid adv:focus-visible:outline-2 adv:focus-visible:-outline-offset-1 adv:focus-visible:outline-focus-ring";

/** Colour transitions, switched off under reduced motion. */
export const motion = "adv:transition-colors adv:duration-(--adv-duration-fast) adv:motion-reduce:transition-none";

const centred = "adv:inline-flex adv:items-center adv:justify-center";
const actionCorners = "adv:rounded-(--adv-shape-action)";
/** The shape of a button: a pill in the public style. */
export const actionShape = cx(centred, actionCorners);
/** A pill whose label stays on one line: tags, chips, filter toggles. A pill in every style. */
export const pill = cx(centred, "adv:rounded-pill adv:whitespace-nowrap");

/**
 * Touch target. On touch screens, a small or text-only target (an inline link, the × on a tag) gets an invisible
 * hit area of 48px, the height of the large control, and at least as wide, centred on it, also in a bar that makes its
 * controls smaller. The visible size is unchanged.
 */
export const touchTarget =
  "adv:pointer-coarse:relative adv:pointer-coarse:after:absolute adv:pointer-coarse:after:top-1/2 adv:pointer-coarse:after:left-1/2 adv:pointer-coarse:after:h-12 adv:pointer-coarse:after:w-full adv:pointer-coarse:after:min-w-12 adv:pointer-coarse:after:-translate-1/2 adv:pointer-coarse:after:content-['']";

/** The number of a source: in a line of text, in a box of a graph, and beside the source itself. Lower than the line it stands in. */
export const sourceMark = cx(pill, "adv:h-4 adv:min-w-4 adv:border-0 adv:bg-surface-subtle adv:px-1 adv:type-label adv:text-ink adv:no-underline");

/** Tag shape: small pill with a mono label. Tags and the chips of a multi-select. */
export const tagShape = cx(pill, "adv:type-label adv:min-h-6.5 adv:max-w-full adv:gap-1 adv:px-3");
/** The words in a tag or chip: one line, shortened when the pill is wider than its place. */
export const tagText = "adv:min-w-0 adv:truncate";
/** The remove button inside a tag or chip. */
export const tagRemove = cx("adv:-mr-1 adv:grid adv:size-4 adv:flex-none adv:cursor-pointer adv:place-items-center adv:rounded-full adv:bg-transparent adv:text-current adv:hover:bg-ink adv:hover:text-surface", focusRing, touchTarget);

/** Selected / current state (tokens chosen, chosen-ink): black ground, surface text in the public style. Pagination. */
export const selected = "adv:bg-chosen adv:text-chosen-ink adv:fc-selected";

/**
 * Quiet hover for low-emphasis items: ghost buttons, pagination, side navigation. Muted text inside turns to ink,
 * because mid-grey on the subtle fill is only 3.7:1.
 */
export const hoverQuiet = "adv:hover:bg-surface-subtle adv:hover:[--adv-muted:var(--adv-ink)]";

/** Disabled look for every control. */
export const disabled =
  "adv:disabled:cursor-not-allowed adv:disabled:border-hairline adv:disabled:bg-surface-subtle adv:disabled:text-ink-muted";

/** Control heights (size tokens), shared by buttons, inputs and selects so they line up. */
export type ControlSize = "sm" | "md" | "lg";
export const controlHeight: Record<ControlSize, string> = {
  sm: "adv:h-(--adv-control-sm) adv:pointer-coarse:h-(--adv-control-lg)",
  md: "adv:h-(--adv-control-md) adv:pointer-coarse:h-(--adv-control-lg)",
  lg: "adv:h-(--adv-control-lg)",
};
export const controlSquare: Record<ControlSize, string> = {
  sm: "adv:size-(--adv-control-sm) adv:pointer-coarse:size-(--adv-control-lg)",
  md: "adv:size-(--adv-control-md) adv:pointer-coarse:size-(--adv-control-lg)",
  lg: "adv:size-(--adv-control-lg)",
};

/** The surface every text-entry control shares: square, control-border, ink text, 16px text on touch screens (no iOS zoom). */
const controlText = "adv:type-body-ui adv:text-ink adv:pointer-coarse:text-[length:calc(16px*var(--adv-text-scale))]";
const controlSurface = cx("adv:rounded-(--adv-shape-control) adv:border adv:border-control-border adv:bg-field adv:hover:border-ink", controlText);

/** The box of a single text-entry control (Input, Textarea, pickers). Width is set by each control. */
export const controlBox = cx(controlSurface,
  "adv:px-3.5 adv:placeholder:text-ink-muted",
  "adv:focus-visible:border-ink", focusRingControl,
  /* Invalid: red border plus a 1px inner line, so it does not rely on colour alone. */
  "adv:aria-[invalid=true]:border-status-red adv:aria-[invalid=true]:shadow-[inset_0_0_0_1px_var(--adv-status-red)]",
  "adv:data-invalid:border-status-red adv:data-invalid:shadow-[inset_0_0_0_1px_var(--adv-status-red)]",
  disabled,
);

/** The box in a MessageBar. In a style where the whole bar is the box, it has no line, ground or ring of its own (tokens write…), and writeRing draws the ring. */
export const writeBox = cx("adv:rounded-(--adv-shape-control) adv:border adv:border-write-line adv:bg-write adv:px-(--adv-write-side) adv:hover:border-write-line-on adv:focus-visible:border-write-line-on", controlText,
  "adv:placeholder:text-ink-muted adv:outline-none adv:focus-visible:outline-solid adv:focus-visible:outline-(length:--adv-write-ring) adv:focus-visible:outline-offset-0 adv:focus-visible:outline-focus-ring");
export const writeRing = "adv:has-[textarea:focus-visible]:outline-solid adv:has-[textarea:focus-visible]:outline-[length:calc(2px-var(--adv-write-ring))] adv:has-[textarea:focus-visible]:outline-focus-ring";

/**
 * The same box around several parts: the frame takes focus, invalid and disabled from the input inside it.
 * controlGroup is one line of parts (InputGroup, Combobox), whose input is groupInput.
 */
export const controlFrame = cx(controlSurface,
  "adv:focus-within:border-ink", focusRingGroup,
  "adv:has-aria-[invalid=true]:border-status-red adv:has-aria-[invalid=true]:shadow-[inset_0_0_0_1px_var(--adv-status-red)]",
  "adv:has-data-invalid:border-status-red adv:has-data-invalid:shadow-[inset_0_0_0_1px_var(--adv-status-red)]",
  "adv:has-disabled:cursor-not-allowed adv:has-disabled:border-hairline adv:has-disabled:bg-surface-subtle adv:has-disabled:text-ink-muted",
);
export const controlGroup = cx(controlFrame, "adv:flex adv:w-full adv:items-center");
/** The bare input inside a controlGroup. */
export const groupInput = "adv:h-full adv:min-w-0 adv:flex-1 adv:border-0 adv:bg-transparent adv:px-3.5 adv:outline-none adv:placeholder:text-ink-muted adv:disabled:cursor-not-allowed";

/**
 * Muted text colour. ink-muted by default; grounds reset it to on-accent, because mid-grey on the
 * accents is only 3.6:1. Every secondary text role uses this, so it is correct on any ground.
 */
const muted = "adv:text-[var(--adv-muted,var(--adv-ink-muted))]";

/** The muted colour on the label a stacked table cell draws before its value. */
export const mutedBefore = "adv:@max-regular:before:text-[var(--adv-muted,var(--adv-ink-muted))]";

/** Text roles. */
export const text = {
  fieldLabel: "adv:type-label adv:text-ink",
  help: `adv:m-0 adv:type-caption ${muted}`,
  error: "adv:m-0 adv:type-caption adv:text-status-red-text",
  eyebrow: "adv:m-0 adv:type-eyebrow adv:capitals adv:text-ink",
  eyebrowMuted: `adv:m-0 adv:type-eyebrow adv:capitals ${muted}`,
  meta: `adv:type-label ${muted}`,
  muted,
  /** Running text, stopped at a readable line length. */
  body: "adv:m-0 adv:max-w-180 adv:type-body-ui adv:text-ink",
  action: "adv:type-info-lg",
} as const;

/**
 * Grounds: the accent panels and quiet fill. Accent grounds carry the "adv-light" class, which re-applies the
 * light theme inside them: everything placed on an accent stays black-on-colour, even in the dark theme.
 */
export type Ground = "green" | "blue" | "white" | "subtle";
/** What every accent ground does besides its colour: light theme inside, black text, muted text turned to black. */
const onAccent = "adv-light adv:text-on-accent adv:[--adv-muted:var(--adv-on-accent)]";
export const ground: Record<Ground, string> = {
  green: `${onAccent} adv:bg-light-green`,
  blue: `${onAccent} adv:bg-light-blue`,
  white: `${onAccent} adv:bg-white`,
  subtle: "adv:bg-surface-subtle adv:text-ink adv:[--adv-muted:var(--adv-ink)]",
};

/**
 * What stands out among its equals: the current page, a selected row, an accent figure. In the brand style it is an accent
 * ground, light in both themes. Another style may tint it instead, and then it follows the page's theme: the
 * "adv-marked" class holds the light theme in the public style only (generate-tokens.mjs).
 */
const onMarked = "adv-marked adv:text-marked-ink adv:[--adv-muted:var(--adv-marked-ink)]";
export const groundMarked = `${onMarked} adv:bg-marked`;
/** The grounds of a report table: its header, and its rows by turns. */
export const groundTableHead = `${onMarked} adv:bg-table-head`;
export const groundTableRow = `${onMarked} adv:bg-table-row adv:even:bg-table-band`;
/** Behind the icon of the current destination in the bottom bar and the rail. */
export const groundPlace = `${onMarked} adv:bg-place-mark`;
/** The selected row of a list or table: the same, quieter. */
export const groundSelected = `${onMarked} adv:bg-row-selected`;
/** Marks the selected row of a list or table, on groundSelected: a black bar on its leading edge. */
export const currentBar = "adv:shadow-[inset_var(--adv-current-bar)_0_0_var(--adv-black)]";

/* ---------- Floating and overlay surfaces (Base UI parts) ---------- */

/** Every floating surface: menus, popovers, select and combobox lists, hover cards. Square, hairline, overlay shadow. */
export const popup = cx(
  "adv:z-(--adv-layer-overlay) adv:min-w-(--anchor-width) adv:max-w-(--available-width) adv:border adv:border-edge adv:bg-float adv:glass adv:rounded-(--adv-shape-surface) adv:text-ink adv:shadow-(--adv-shadow-overlay) adv:outline-none",
  "adv:move-pop",
);

/** Keeps a floating surface inside the room beside its trigger: it scrolls instead of running off a short screen. */
export const popupFits = "adv:max-h-(--available-height) adv:overflow-y-auto adv:overscroll-contain";

/** Positioner wrapper: keeps the popup above page content. */
export const positioner = "adv:z-(--adv-layer-overlay) adv:outline-none";

/** Dialog-level surfaces: dialogs, alert dialogs, sheets, the command palette. */
export const overlaySurface = "adv:[--adv-edge-left:0px] adv:[--adv-edge-right:0px] adv:bg-float adv:glass adv:text-ink adv:shadow-(--adv-shadow-overlay) adv:outline-none";

/** Scrim behind modal surfaces. */
export const backdrop = cx("adv:fixed adv:inset-0 adv:z-(--adv-layer-overlay) adv:bg-scrim adv:move-scrim");

/** A row in any list of choices: menu items, select options, combobox and command items, navigation links. */
export const listItem = cx(
  "adv:relative adv:mx-(--adv-item-inset) adv:rounded-(--adv-shape-item) adv:flex adv:min-h-(--adv-control-sm) adv:pointer-coarse:min-h-(--adv-control-lg) adv:cursor-default adv:select-none adv:items-center adv:gap-2 adv:px-3 adv:py-1.5 adv:type-body-sm adv:wrap-anywhere adv:text-ink adv:outline-none",
  "adv:data-highlighted:bg-surface-subtle adv:data-highlighted:[--adv-muted:var(--adv-ink)] adv:data-disabled:pointer-events-none adv:data-disabled:text-ink-muted",
);

/** Group label inside lists. */
export const listLabel = cx(text.eyebrow, "adv:mx-(--adv-item-inset) adv:px-3 adv:pt-2.5 adv:pb-1");

/** The same above the options of a select or combobox. */
export const optionLabel = cx(listLabel, "adv:pl-(--adv-option-pad)");

/** Hairline separator inside lists and toolbars. */
export const listSeparator = "adv:mx-(--adv-item-inset) adv:my-1 adv:h-px adv:bg-hairline";

/** Padding of every list popup. */
export const listPadding = "adv:py-[max(var(--adv-space-half),var(--adv-item-inset))]";

/** Trailing keyboard shortcut / meta text in a list row. */
export const shortcut = `adv:ml-auto adv:pl-4 adv:type-label ${muted}`;

/**
 * No bar of the browser's own on a scroller that shows in another way that there is more: ScrollArea draws its bar itself,
 * a row of tabs fades at its ends. It must stand on the scroller: what Base UI sends along for it is a style
 * element, which loses to our scrollbar rules and which a strict security policy blocks.
 */
export const noScrollbar = "adv:[scrollbar-width:none] adv:[&::-webkit-scrollbar]:hidden";

/* ---------- Segmented control (ToggleGroup, Tabs "segmented") ---------- */
/** Around the track: when the options are wider than their place, they scroll sideways in it. The padding leaves room for the focus ring and the touch targets; the margin takes it back. */
export const segmentedScroll = cx(noScrollbar, "adv:-m-2.5 adv:max-w-[calc(100%+var(--adv-space-1)*2.5)] adv:min-w-0 adv:overflow-x-auto adv:overscroll-x-contain adv:p-2.5 adv:pointer-events-none adv:*:pointer-events-auto");
export const segmentedTrack = cx(actionCorners, "adv:move-marks adv:inline-flex adv:w-fit adv:gap-0.5 adv:border adv:border-segment-line adv:bg-segment adv:p-0.75");
export const segmentedItem = cx(actionShape, "adv:whitespace-nowrap", text.action, focusRing, motion, touchTarget, "adv:cursor-pointer adv:px-3.5 adv:py-1.5 adv:text-ink-muted adv:hover:text-ink");
/** Pressed / selected segment. Base UI marks it with data-pressed (toggles) or data-active (tabs). */
export const segmentedOn = "adv:data-pressed:bg-segment-on adv:data-pressed:text-segment-on-ink adv:data-pressed:shadow-(--adv-shadow-segment) adv:data-pressed:fc-selected adv:data-active:bg-segment-on adv:data-active:text-segment-on-ink adv:data-active:shadow-(--adv-shadow-segment) adv:data-active:fc-selected";

/** The mark of a segmented control while it slides from one segment to the next (useSlidingMark). */
export const segmentedMark = cx(actionCorners, "adv:sliding-mark adv:bg-segment-on adv:shadow-(--adv-shadow-segment) adv:fc-selected");

/** The 18px box shared by checkbox and radio. Checked = chosen. */
export const choiceBox = cx(
  "adv:m-0 adv:mt-0.5 adv:grid adv:size-4.5 adv:flex-none adv:cursor-pointer adv:place-items-center adv:border adv:border-control-border adv:rounded-(--adv-shape-mark) adv:bg-field adv:text-chosen-ink",
  "adv:hover:border-ink adv:data-checked:border-chosen adv:data-checked:bg-chosen adv:data-checked:fc-selected adv:data-indeterminate:border-chosen adv:data-indeterminate:bg-chosen adv:data-indeterminate:fc-selected adv:data-disabled:cursor-not-allowed adv:data-disabled:border-hairline adv:data-disabled:bg-surface-subtle",
  focusRing,
);
/** Label beside a checkbox, radio or switch. The whole label is the target: on touch screens it is padded to 48px. */
export const choiceLine = "adv:inline-flex adv:align-top adv:cursor-pointer adv:items-start adv:gap-2.5 adv:type-body-ui adv:text-ink adv:has-data-disabled:cursor-not-allowed adv:has-data-disabled:text-ink-muted";
export const choiceLabel = cx(choiceLine, "adv:pointer-coarse:py-3 adv:pointer-coarse:my-[calc(var(--adv-in-line,0)*--spacing(-3))]");

/* ---------- Lists of options (Select, Combobox) ---------- */

/** Scrolling popup that holds a list of options. */
export const listPopup = cx(popup, listPadding, "adv:max-h-[min(22.5rem,var(--available-height))] adv:overflow-y-auto adv:overscroll-contain");
/** An option row with room for the check mark on the right. */
export const optionItem = cx(listItem, "adv:pl-(--adv-option-pad) adv:pr-8");
/** Check mark of the selected option. */
export const optionIndicator = "adv:absolute adv:right-3 adv:flex";
/** Closed trigger of a picker (Select, DatePicker): a control box with value and a trailing icon. */
export const pickerTrigger = cx(controlBox, "adv:w-full adv:flex adv:cursor-pointer adv:items-center adv:justify-between adv:gap-2 adv:text-left adv:data-placeholder:text-ink-muted");
/** Square icon-only button inside a control or a calendar header. */
export const iconButton = cx(focusRing, motion, hoverQuiet, "adv:grid adv:flex-none adv:cursor-pointer adv:place-items-center adv:text-ink adv:disabled:cursor-not-allowed adv:disabled:opacity-40");

/** Height transition of everything that folds: Accordion, Collapsible, FileDiff (Base UI measures the height). */
/** The arrow before what folds: it points down while that is open. Inside a trigger that is a group. */
export const foldTurn = "adv:flex adv:flex-none adv:move-turn adv:group-data-panel-open:rotate-90";

export const panelMotion = cx(
  "adv:flow-root adv:overflow-y-clip adv:move-fold",
  "adv:data-starting-style:h-0 adv:data-ending-style:h-0 adv:[&[hidden]:not([hidden='until-found'])]:hidden",
);

/* ---------- Scrolling rows ---------- */

/**
 * A bar at the foot of the screen (ActionBar, MessageBar). It reaches through the Page gutter to the sides of its slot and
 * down over what the device covers (bar-reach 1), or is as wide as the content and stands clear of both (bar-reach 0).
 * Its line at the top counts as part of the room above, so what is in it stands in the middle.
 */
const footPlace = cx(
  "adv:[--adv-foot-safe:var(--adv-shell-safe-bottom,var(--adv-safe-bottom))] adv:[--adv-foot-room:calc(var(--adv-bar-inset)+var(--adv-foot-safe)*(1-var(--adv-bar-reach)))]",
  "adv:sticky adv:bottom-[calc(var(--adv-shell-bottom,0px)+var(--adv-foot-room))] adv:z-(--adv-layer-bar) adv:mr-[calc(var(--adv-foot-side,0px)*(1-var(--adv-bar-reach))-var(--adv-gutter-right,0px)*var(--adv-bar-reach))] adv:ml-[calc(var(--adv-foot-side,0px)*(1-var(--adv-bar-reach))-var(--adv-gutter-left,0px)*var(--adv-bar-reach))] adv:flex adv:screen-only",
);
export const footBar = cx(footPlace,
  "adv:rounded-(--adv-shape-bar) adv:border-t adv:border-bar-line adv:bg-bar adv:glass adv:rim adv:shadow-(--adv-shadow-bar) adv:pt-[calc(var(--adv-bar-pad)-1px)] adv:pr-[calc(max(var(--adv-gutter-right,0px)*var(--adv-bar-reach),var(--adv-bar-pad)*(1-var(--adv-bar-reach)))+var(--adv-foot-side,0px)*var(--adv-bar-reach))] adv:pb-[calc(var(--adv-bar-pad)+var(--adv-foot-safe)*var(--adv-bar-reach))] adv:pl-[calc(max(var(--adv-gutter-left,0px)*var(--adv-bar-reach),var(--adv-bar-pad)*(1-var(--adv-bar-reach)))+var(--adv-foot-side,0px)*var(--adv-bar-reach))]",
);
/**
 * The foot of a conversation (MessageBar). Where bars reach the edges it is one band, as above. Where they stand clear, the band has no
 * ground: the box (footBox) lies on the page by itself, and what scrolls under it fades out (foot-cover).
 */
export const footBand = cx(footPlace, "adv:foot-cover adv:border-t-[length:calc(var(--adv-bar-reach)*1px)] adv:border-bar-line adv:bg-foot",
  "adv:pt-[max(0px,calc(var(--adv-bar-pad)*var(--adv-bar-reach)-1px))] adv:pb-[calc((var(--adv-bar-pad)+var(--adv-foot-safe))*var(--adv-bar-reach))] adv:pr-[calc((var(--adv-gutter-right,0px)+var(--adv-foot-side,0px))*var(--adv-bar-reach))] adv:pl-[calc((var(--adv-gutter-left,0px)+var(--adv-foot-side,0px))*var(--adv-bar-reach))]");
export const footBox = "adv:relative adv:rounded-(--adv-shape-bar) adv:bg-[color-mix(in_srgb,var(--adv-joined-ground)_calc(var(--adv-joined,0)*100%),var(--adv-write-ground))] adv:glass adv:rim adv:shadow-(--adv-shadow-bar) adv:p-(--adv-foot-pad)";
/**
 * A Question and the box of a MessageBar as they become one (joining.ts): --adv-joined goes from 0 to 1 on both, and with it the
 * ground, the corners where they meet and the shadow of the card. Until they nearly touch, each is a box of its own; the shadow of the lower one ends where the card does.
 * Over the last 8px (data-adv-joined="whole") the card loses its foot and the box its top, and between them nothing is drawn. Each has its half
 * of the shadow of one tall box (joined-shadow in base.css), and the box goes on with the line at the sides of the card (joined-rim).
 * Where they meet is seldom a whole pixel, and two edges that each cover half of one let the page through as a line. So the
 * card goes on for 9px, to the box and behind it (joined-tail). That only works because the ground of both is opaque by then (token joined-ground),
 * and without the glass of the box, which would draw that half pixel twice.
 */
export const joinedCard = cx("adv:relative adv:print:[--adv-joined:0] adv:rounded-t-[calc(var(--adv-shape-surface)+(var(--adv-shape-bar)-var(--adv-shape-surface))*var(--adv-joined,0))] adv:rounded-b-[calc(var(--adv-shape-surface)*(1-var(--adv-joined,0)))]",
  "adv:bg-[color-mix(in_srgb,var(--adv-joined-ground)_calc(var(--adv-joined,0)*100%),var(--adv-panel))] adv:not-print:data-adv-joined:joining-shadow",
  "adv:not-print:data-[adv-joined=whole]:border-b-transparent adv:not-print:data-[adv-joined=whole]:shadow-none adv:not-print:data-[adv-joined=whole]:joined-shadow-top adv:not-print:data-[adv-joined=whole]:joined-tail adv:not-print:data-[adv-joined=whole]:[clip-path:inset(-40px_-40px_-9px)]");
export const joinedBox = cx("adv:rounded-t-[calc(var(--adv-shape-bar)*(1-var(--adv-joined,0)))]",
  "adv:group-data-adv-joined/bar:[clip-path:inset(calc(-56px*(1-var(--adv-joined,0))-4px*var(--adv-bar-reach))_-40px_-40px)]",
  "adv:group-data-[adv-joined=whole]/bar:shadow-none adv:group-data-[adv-joined=whole]/bar:joined-shadow-foot adv:group-data-[adv-joined=whole]/bar:joined-rim adv:group-data-[adv-joined=whole]/bar:no-glass adv:group-data-[adv-joined=whole]/bar:[clip-path:inset(calc(-4px*var(--adv-bar-reach)-max(0px,var(--adv-joined-gap,0px)))_-40px_-40px)]");

/** Fades the end of a horizontally scrolling row that has more behind it (see useScrollEdges). */
export const scrollFade = {
  none: "",
  start: "adv:mask-l-from-[calc(100%-var(--adv-space-4))]",
  end: "adv:mask-r-from-[calc(100%-var(--adv-space-4))]",
  both: "adv:mask-x-from-[calc(100%-var(--adv-space-4))]",
} as const;

/* ---------- Own width and spacing ---------- */

/**
 * A small part (a button, a tag, a checkbox and its label) is as wide as its content wherever it is put. Page, Stack and
 * Section are columns that stretch what is in them, which is right for a field or a table and wrong for these.
 */
export const ownWidth = "adv:w-fit adv:max-w-full";
/** A live region with nothing to say takes no place in a row, and no gap. */
const silent = "adv:[&>:is([role=status],[role=alert],[aria-live]):empty]:absolute";
/** The part of a dialog or sheet that takes the height left over and holds what scrolls. */
export const overlayColumn = "adv:relative adv:flex adv:min-h-0 adv:flex-1 adv:flex-col";
/**
 * A row of buttons and other small controls: page and section actions, a toolbar. Words in it have the text of an app. It is as wide
 * as what is in it, so a Toolbar in it can't be measured by its own width (it would have none) and goes by the width of the place around.
 */
export const actionRow = cx("adv:[--adv-toolbar-measure:normal] adv:flex adv:max-w-full adv:min-w-0 adv:flex-wrap adv:items-center adv:gap-2 adv:type-body-ui", silent);
/**
 * For a row that ends at the edge of its place, or stands on a line of text. A ghost button has no edge of its own until it is
 * pointed at, so there its sign or words are what lines up (quietStart, quietEnd), and its room above and below does not make the line
 * taller (inLine). The place says so and the control does it (Button, choiceLabel); a box in the row says 0 again (plainEdge).
 */
export const quietStart = "adv:[--adv-quiet-start:1]";
export const quietEnd = "adv:[--adv-quiet-end:1]";
export const inLine = "adv:[--adv-in-line:1]";
export const plainEdge = "adv:[--adv-quiet-start:0] adv:[--adv-quiet-end:0] adv:[--adv-in-line:0]";
/**
 * A row in a frame that buttons stand close to. What has no ground of its own (words, a status, a checkbox, a link) keeps the
 * distance of the text in the frame, on the side where it comes first or last.
 */
export const looseEnds = cx("adv:has-[>:nth-child(1_of_:not(:empty)):is(span,label,p,div[role=status],a):not([data-adv-small=button])]:pl-(--adv-write-side)",
  "adv:has-[>:nth-last-child(1_of_:not(:empty)):is(span,label,p,div[role=status],a):not([data-adv-small=button])]:pr-(--adv-write-side)");
/** sm, md, lg share the control heights with inputs; xl (56px, fab-size) is the floating primary action. */
export type ButtonSize = ControlSize | "xl";
/* A ghost button in a place that asks for it: the room around its sign or words reaches out of the row's ends, and out of the line it stands on. */
const quietSide: Record<ButtonSize, string> = { sm: "adv:[--adv-quiet-room:--spacing(3.5)]", md: "adv:[--adv-quiet-room:--spacing(4)]", lg: "adv:[--adv-quiet-room:--spacing(4)]", xl: "adv:[--adv-quiet-room:--spacing(4)]" };
const quietSign: Record<ButtonSize, string> = {
  sm: "adv:[--adv-quiet-room:calc((var(--adv-control-sm)+--spacing(-4))/2)] adv:pointer-coarse:[--adv-quiet-room:calc((var(--adv-control-lg)+--spacing(-4))/2)]",
  md: "adv:[--adv-quiet-room:calc((var(--adv-control-md)+--spacing(-5))/2)] adv:pointer-coarse:[--adv-quiet-room:calc((var(--adv-control-lg)+--spacing(-5))/2)]",
  lg: "adv:[--adv-quiet-room:calc((var(--adv-control-lg)+--spacing(-5))/2)]",
  xl: "adv:[--adv-quiet-room:calc((var(--adv-fab-size)+--spacing(-5))/2)]",
};
const quietLine: Record<ButtonSize, string> = {
  sm: "adv:[--adv-quiet-height:var(--adv-control-sm)] adv:pointer-coarse:[--adv-quiet-height:var(--adv-control-lg)]",
  md: "adv:[--adv-quiet-height:var(--adv-control-md)] adv:pointer-coarse:[--adv-quiet-height:var(--adv-control-lg)]",
  lg: "adv:[--adv-quiet-height:var(--adv-control-lg)]",
  xl: "adv:[--adv-quiet-height:var(--adv-fab-size)]",
};
const quietMargins = "adv:my-[calc(var(--adv-in-line,0)*(var(--adv-space-half)*5.5*var(--adv-text-scale)-var(--adv-quiet-height))/2)] adv:begins:ml-[calc(var(--adv-quiet-start,0)*-1*var(--adv-quiet-room))] adv:ends:mr-[calc(var(--adv-quiet-end,0)*-1*var(--adv-quiet-room))]";
/** For what stands around a ghost button and is the part of the row in its place (CopyButton): the button inside then says plainEdge. */
export const quiet = (size: ButtonSize, sign: boolean) => cx(quietMargins, quietLine[size], sign ? quietSign[size] : quietSide[size]);
/** The same in a small popup, which can also hold a title and text: only what begins with a small part is a row of them. */
export const looseParts = "adv:has-[>[data-adv-small]:nth-child(1_of_:not(:empty))]:flex adv:has-[>[data-adv-small]:nth-child(1_of_:not(:empty))]:flex-wrap adv:has-[>[data-adv-small]:nth-child(1_of_:not(:empty))]:items-center adv:has-[>[data-adv-small]:nth-child(1_of_:not(:empty))]:gap-2";
/** A place for a value (a fact, a table cell): several small parts in it stand in a row with space between them. */
export const smallParts = "adv:has-[>[data-adv-small]~[data-adv-small]]:flex adv:has-[>[data-adv-small]~[data-adv-small]]:flex-wrap adv:has-[>[data-adv-small]~[data-adv-small]]:items-center adv:has-[>[data-adv-small]~[data-adv-small]]:gap-2";
/** Holds an icon on the first line of the text beside it. */
export const firstLine = "adv:flex adv:h-[calc(var(--adv-space-half)*5.5*var(--adv-text-scale))] adv:flex-none adv:items-center";
/** The same for what an app puts there: an Avatar is taller than the line and starts with it, a small sign stands on it. */
export const firstLineSlot = "adv:flex adv:min-h-[calc(var(--adv-space-half)*5.5*var(--adv-text-scale))] adv:max-w-2/5 adv:flex-none adv:items-center adv:gap-2";
/** A name with its text under it, beside a picture or an icon. */
export const titleLines = "adv:flex adv:min-w-0 adv:flex-1 adv:flex-col adv:gap-0.5";
/** Table parts and what stands in for rows leave the table layout when the table stacks. */
export const stackBlock = "adv:@max-regular:block";
/**
 * The space between the blocks of a page: Page, Columns, a tab panel. Inside a box (innerRhythm) the box's own space
 * holds for these too, however deep they are; a new slot (a Page in a pane) starts with the page's again.
 */
export const rhythmGap = "adv:[--adv-row-gap:var(--adv-box-gap,var(--adv-rhythm-small))] adv:@medium/slot:[--adv-row-gap:var(--adv-box-gap,var(--adv-rhythm-medium))] adv:@large/slot:[--adv-row-gap:var(--adv-box-gap,var(--adv-rhythm-large))] adv:short:[--adv-row-gap:var(--adv-box-gap,--spacing(4))] adv:gap-(--adv-row-gap)";
export const rhythm = cx("adv:flex adv:flex-col", rhythmGap);
/** The space between the blocks inside a box: Section, a dialog's body, an accordion panel. */
export const innerRhythm = "adv:flex adv:flex-col adv:[--adv-box-gap:var(--adv-rhythm-box)] adv:gap-(--adv-box-gap)";

/** Headlines and labels: a word too long for its line is hyphenated or, failing that, broken. Ordinary words stay whole (base.css). */
export const longWords = "adv:long-words";

/* ---------- Slots and gutters ---------- */

/**
 * A slot: something that hands its content a width to respond to (a Page, a SplitView pane, a Hero band). Content
 * placed in it asks "how wide is my slot?" with adv:@medium/slot: and adv:@large/slot:, never "how wide is the window?".
 */
export const slot = "adv:@container/slot adv:[--adv-box-gap:initial]";
/**
 * Side gutter of rows that reach the edges of their slot (EdgeRowsContext): 16px, 24px from container-medium. A place whose rows
 * should start on another line (the list pane of a SplitView in a Page) publishes it as --adv-row-gutter.
 */
export const slotGutter = "adv:[--adv-row-side:var(--adv-space-2)] adv:@medium/slot:[--adv-row-side:var(--adv-space-3)] adv:pl-[calc(var(--adv-row-gutter,max(var(--adv-row-side),var(--adv-edge-left)))-var(--adv-row-in,0px))] adv:pr-[calc(max(var(--adv-row-side),var(--adv-edge-right),var(--adv-end-gutter,0px))-var(--adv-row-in,0px))]";
/**
 * Side gutter of a Page's content column: 16px, 24px from container-medium, 48px from container-large. It is
 * published as --adv-gutter-left and --adv-gutter-right, so a part that reaches the slot's edges (ActionBar) reads it
 * instead of guessing. They differ where the device covers one side (a phone's camera): content keeps clear of it.
 * --adv-end-gutter comes from a SplitView in a Page, whose detail ends where the outer Page's content ends.
 */
export const pageGutter = cx("adv:[--adv-side:var(--adv-space-2)] adv:@medium/slot:[--adv-side:var(--adv-space-3)] adv:@large/slot:[--adv-side:var(--adv-gutter-large)]",
  "adv:[--adv-gutter-left:max(var(--adv-side),var(--adv-edge-left))] adv:[--adv-gutter-right:max(var(--adv-side),var(--adv-edge-right),var(--adv-end-gutter,0px))] adv:pl-(--adv-gutter-left) adv:pr-(--adv-gutter-right)",
  "adv:*:[--adv-edge-left:0px] adv:*:[--adv-edge-right:0px]");
/** The page of a conversation is one column, as wide as what one writes in: the message bar has the edges of what stands above it. */
export const talkColumn = cx("adv:@medium/slot:has-[>[data-adv-message-bar]]:[--adv-side:max(var(--adv-space-3),calc((min(100cqw,var(--adv-content-max))-44rem)/2))]",
  "adv:@large/slot:has-[>[data-adv-message-bar]]:[--adv-side:max(var(--adv-gutter-large),calc((min(100cqw,var(--adv-content-max))-44rem)/2))]");
/** A box in a page (a column, an outlined Section): its sides are not the page's, so what reaches the gutter stops at them. */
export const noGutter = "adv:[--adv-gutter-left:0px] adv:[--adv-gutter-right:0px] adv:[--adv-gutter-block:0px]";
/**
 * The same gutter for a full-width band (a Hero): its content lines up with the Page column, including when the
 * column stops at content-max and centres on wide screens.
 */
export const bandGutter = cx("adv:[--adv-side:var(--adv-space-2)] adv:@medium/slot:[--adv-side:var(--adv-space-3)] adv:@large/slot:[--adv-side:max(var(--adv-gutter-large),calc((100%-var(--adv-content-max))/2+var(--adv-gutter-large)))]",
  "adv:pl-[max(var(--adv-side),var(--adv-edge-left))] adv:pr-[max(var(--adv-side),var(--adv-edge-right))]");

/* ---------- Shared overlay parts ---------- */

/** Title and description of a dialog, sheet or popover. */
export const overlayTitle = "adv:m-0 adv:type-headline-xs adv:text-ink";
export const overlayDescription = cx(text.muted, "adv:m-0 adv:type-body-sm");
/** A sideways phone shows little over its keyboard. While one writes to the AI there, title and close corner of a dialog make way for the fields. */
export const giveWay = "adv:short:[[data-adv-keyboard]:has([data-over])_&]:hidden";
/** Where the close button of a dialog or sheet sits: on the line of the title, its cross as far from the side as the text. */
export const closeCorner = cx("adv:absolute adv:top-6 adv:right-4 adv:pointer-coarse:right-2 adv:flex adv:h-[1lh] adv:items-center adv:type-headline-xs", giveWay);
/** "Nothing matches" line of a filtered list (Combobox, Command). */
export const emptyState = cx(text.muted, "adv:px-3 adv:py-6 adv:text-center adv:type-body-sm adv:empty:hidden");

/** Track and bar of everything that shows progress: square, ink on subtle. */
export const barTrack = "adv:w-full adv:overflow-hidden adv:bg-track";
export const barFill = "adv:block adv:h-full adv:bg-chosen adv:fc-mark adv:transition-[width] adv:duration-(--adv-motion-edge) adv:ease-(--adv-motion-edge-ease) adv:motion-reduce:transition-none";
/** A bar with no value to show: a third of the track, moving; under reduced motion the whole track pulses. */
export const barMoving = "adv:w-1/3 adv:animate-[adv-indeterminate_1.2s_ease-in-out_infinite] adv:motion-reduce:w-full adv:motion-reduce:animate-pulse";

/** What turns while work goes on. Under reduced motion it fades in and out in its place, so it never looks as if the work has stopped. */
export const spinning = "adv:inline-flex adv:flex-none adv:animate-spin adv:motion-reduce:animate-pulse";

/**
 * How far a piece of work has come, on its own (Activity) or as one of several (TimelineItem, Plan), and the sign for each. "suggested" is
 * not agreed on yet, "flagged" is done with something in it that a person should look at, "skipped" was not needed.
 */
export type WorkState = "suggested" | "waiting" | "asking" | "running" | "done" | "flagged" | "skipped" | "failed" | "stopped";
export const workIcon: Record<WorkState, string> = { suggested: "circle", waiting: "schedule", asking: "front_hand", running: "progress_activity", done: "check", flagged: "priority_high", skipped: "skip_next", failed: "error", stopped: "stop_circle" };
/** The colour of that sign on the ground of the page: the same as the dot of a WorkStatus. Yellow can't be read on white, so what needs a person is told by its ground (workGround) or in ink. */
export const workInk: Record<WorkState, string> = {
  suggested: muted, waiting: muted, skipped: muted, stopped: muted, asking: "adv:text-ink", flagged: "adv:text-ink",
  running: "adv:text-status-blue", done: "adv:text-status-green", failed: "adv:text-status-red-text",
};
/** The same sign on a ground of its own. Solid where a person has something to do, a tint where it goes by itself, a dashed ring for what is only suggested. */
export const workGround: Record<WorkState, string> = {
  suggested: cx(muted, "adv:border adv:border-dashed adv:border-current"),
  waiting: cx(muted, "adv:bg-surface-subtle"),
  skipped: cx(muted, "adv:bg-surface-subtle"),
  stopped: cx(muted, "adv:bg-surface-subtle"),
  running: cx(workInk.running, "adv:bg-[color-mix(in_srgb,var(--adv-status-blue)_14%,transparent)]"),
  done: cx(workInk.done, "adv:bg-[color-mix(in_srgb,var(--adv-status-green)_14%,transparent)]"),
  flagged: "adv:bg-[color-mix(in_srgb,var(--adv-status-yellow)_45%,transparent)] adv:text-ink",
  asking: "adv:bg-status-yellow adv:text-on-accent",
  failed: "adv:bg-status-red adv:text-white",
};
/** What is said in quiet text: it has not begun, or it won't be done. */
export const workQuiet = (state: WorkState | undefined) => state === "waiting" || state === "skipped" || state === "stopped";
/** Work that is behind one: the line of a Timeline is filled down to the next step. */
export const workOver = (state: WorkState | undefined) => state === "done" || state === "flagged" || state === "skipped";

/** A list without bullets or space of its own, its items one under the other. */
export const listPlain = "adv:m-0 adv:flex adv:list-none adv:flex-col adv:p-0";
