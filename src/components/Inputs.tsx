import * as React from "react";
import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { Autocomplete as BaseAutocomplete } from "@base-ui/react/autocomplete";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { Popover as BasePopover } from "@base-ui/react/popover";
import { DayPicker, type DayPickerProps } from "react-day-picker";
import {
  cx, type Locked, controlBox, controlHeight, controlSquare, text, focusRing,
  positioner, popup, listPopup, listItem, listLabel, listSeparator, optionItem, optionIndicator,
  pickerTrigger, iconButton, backdrop, overlaySurface, popMotion, shortcut, controlGroup, groupInput, tagShape, tagRemove, ground, own } from "../recipes";
import { Icon } from "./Icon";
import { Kbd } from "./Structure";

/** Brand date format: "2026 / 12 / 21". Use it wherever a date is printed. */
export function formatDate(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()} / ${p(d.getMonth() + 1)} / ${p(d.getDate())}`;
}

const emptyClass = cx(text.muted, "adv:px-3 adv:py-6 adv:text-center adv:type-body-sm adv:empty:hidden");

/* ---------- Combobox: pick from a long list by typing ---------- */

/** The frame the list opens under: the input row, or the chips box of a multi-select. */
const AnchorContext = React.createContext<React.RefObject<HTMLDivElement> | null>(null);

/**
 * Root. Pass `items` (strings or {value,label}) and render ComboboxInput (one value) or ComboboxChips
 * (`multiple`), then ComboboxContent.
 */
export function Combobox<Value, Multiple extends boolean | undefined = false, Item = Value>(props: BaseCombobox.Root.Props<Value, Multiple, Item>) {
  const anchor = React.useRef<HTMLDivElement>(null);
  return <AnchorContext.Provider value={anchor}><BaseCombobox.Root {...own(props)} /></AnchorContext.Provider>;
}

const comboTrigger = cx(iconButton, controlSquare.sm, "adv:rounded-full");

export interface ComboboxInputProps extends Locked<BaseCombobox.Input.Props> {
  /** Shows a clear button when there is a value. */
  showClear?: boolean;
}
/** Text box that filters the list; the chevron opens it. Put it inside Field for a label. */
export function ComboboxInput({ showClear = true, ...rest }: ComboboxInputProps) {
  const anchor = React.useContext(AnchorContext);
  return (
    <BaseCombobox.InputGroup ref={anchor ?? undefined} className={cx(controlGroup, controlHeight.md, "adv:gap-1 adv:pr-1")}>
      <BaseCombobox.Input className={groupInput} {...own(rest)} />
      {showClear && (
        <BaseCombobox.Clear className={comboTrigger} aria-label="Clear">
          <Icon name="close" size={16} />
        </BaseCombobox.Clear>
      )}
      <BaseCombobox.Trigger className={comboTrigger} aria-label="Open list">
        <Icon name="expand_more" />
      </BaseCombobox.Trigger>
    </BaseCombobox.InputGroup>
  );
}

export interface ComboboxChipsProps extends Locked<BaseCombobox.Input.Props> {
  /** Text for a chip's value. Default: the item itself, or its `label`. */
  chipLabel?: (item: any) => string;
}
const labelOf = (item: any): string => (typeof item === "object" && item !== null ? String(item.label ?? item.value) : String(item));

/**
 * The box of a multi-select (`<Combobox multiple>`): each chosen value is a chip with a remove button, followed by
 * the text box that filters the list. Backspace removes the last chip. The box grows in height as chips wrap.
 */
export function ComboboxChips({ chipLabel = labelOf, placeholder, ...rest }: ComboboxChipsProps) {
  const anchor = React.useContext(AnchorContext);
  return (
    <BaseCombobox.Chips ref={anchor ?? undefined} className={cx(controlGroup, "adv:min-h-(--adv-control-md) adv:pointer-coarse:min-h-(--adv-control-lg) adv:flex-wrap adv:gap-1 adv:py-1 adv:pr-1 adv:pl-1.5")}>
      <BaseCombobox.Value>
        {(value: unknown[]) => (
          <>
            {value.map((item) => {
              const label = chipLabel(item);
              return (
                <BaseCombobox.Chip key={label} className={cx(tagShape, ground.subtle)} aria-label={label}>
                  {label}
                  <BaseCombobox.ChipRemove className={tagRemove} aria-label={`Remove ${label}`}><span aria-hidden>×</span></BaseCombobox.ChipRemove>
                </BaseCombobox.Chip>
              );
            })}
            <BaseCombobox.Input className={cx(groupInput, "adv:h-7 adv:min-w-24 adv:px-1.5")} placeholder={value.length ? undefined : placeholder} {...own(rest)} />
          </>
        )}
      </BaseCombobox.Value>
      <BaseCombobox.Trigger className={cx(comboTrigger, "adv:ml-auto")} aria-label="Open list">
        <Icon name="expand_more" />
      </BaseCombobox.Trigger>
    </BaseCombobox.Chips>
  );
}

export interface ComboboxContentProps {
  /** Shown when nothing matches. */
  emptyText?: string;
  /** Render function for each item (or group), as Base UI's List expects; or static children. */
  children: React.ReactNode | ((item: any, index: number) => React.ReactNode);
}
/** The filtered list under the input. */
export function ComboboxContent({ emptyText = "No results.", children }: ComboboxContentProps) {
  const anchor = React.useContext(AnchorContext);
  return (
    <BaseCombobox.Portal>
      <BaseCombobox.Positioner className={positioner} sideOffset={4} anchor={anchor ?? undefined}>
        <BaseCombobox.Popup className={cx(listPopup, "adv:max-w-(--available-width)")}>
          <BaseCombobox.Empty className={emptyClass}>{emptyText}</BaseCombobox.Empty>
          <BaseCombobox.List className="adv:data-empty:p-0">{children}</BaseCombobox.List>
        </BaseCombobox.Popup>
      </BaseCombobox.Positioner>
    </BaseCombobox.Portal>
  );
}
export function ComboboxItem({ children, ...rest }: Locked<BaseCombobox.Item.Props>) {
  return (
    <BaseCombobox.Item className={optionItem} {...own(rest)}>
      {children}
      <BaseCombobox.ItemIndicator className={optionIndicator}><Icon name="check" size={16} /></BaseCombobox.ItemIndicator>
    </BaseCombobox.Item>
  );
}
export const ComboboxGroup = BaseCombobox.Group as React.ComponentType<Locked<BaseCombobox.Group.Props>>;
export const ComboboxCollection = BaseCombobox.Collection;
export function ComboboxLabel(props: Locked<BaseCombobox.GroupLabel.Props>) {
  return <BaseCombobox.GroupLabel className={listLabel} {...own(props)} />;
}
export function ComboboxSeparator(props: Locked<BaseCombobox.Separator.Props>) {
  return <BaseCombobox.Separator className={listSeparator} {...own(props)} />;
}

/* ---------- Command: searchable list of actions ---------- */

export interface CommandItem {
  value: string;
  label: string;
  /** Material Symbols name. */
  icon?: string;
  /** Keyboard shortcut hint, e.g. "⌘K". */
  shortcut?: string;
  onSelect: () => void;
}
export interface CommandGroup { label: string; items: CommandItem[] }

export interface CommandProps {
  groups: CommandGroup[];
  placeholder?: string;
  emptyText?: string;
  /** Called after an item runs (CommandDialog uses it to close). */
  onDone?: () => void;
}

/** Search box over grouped actions. Arrow keys move, Enter runs. Inline: use CommandDialog for the ⌘K palette. */
export function Command({ groups, placeholder = "Search…", emptyText = "No results.", onDone }: CommandProps) {
  const hintId = React.useId();
  return (
    <BaseAutocomplete.Root open inline items={groups} autoHighlight="always" keepHighlight
      itemToStringValue={(i: CommandItem) => i.label}>
      <div className="adv:flex adv:items-center adv:gap-2 adv:border-b adv:border-hairline adv:px-3.5 adv:text-ink-muted">
        <Icon name="search" />
        <BaseAutocomplete.Input placeholder={placeholder} aria-label={placeholder} aria-describedby={hintId}
          className={cx("adv:h-(--adv-control-lg) adv:min-w-0 adv:flex-1 adv:bg-transparent adv:type-body-ui adv:text-ink adv:placeholder:text-ink-muted adv:pointer-coarse:text-[16px]", focusRing)} />
      </div>
      <div className="adv:max-h-[min(60dvh,24rem)] adv:overflow-y-auto adv:overscroll-contain adv:py-1">
        <BaseAutocomplete.Empty className={emptyClass}>{emptyText}</BaseAutocomplete.Empty>
        <BaseAutocomplete.List>
          {(g: CommandGroup) => (
            <BaseAutocomplete.Group key={g.label} items={g.items}>
              <BaseAutocomplete.GroupLabel className={listLabel}>{g.label}</BaseAutocomplete.GroupLabel>
              <BaseAutocomplete.Collection>
                {(i: CommandItem) => (
                  <BaseAutocomplete.Item key={i.value} value={i} className={listItem} onClick={() => { i.onSelect(); onDone?.(); }}>
                    {i.icon && <Icon name={i.icon} size={16} />}
                    <span className="adv:min-w-0 adv:truncate">{i.label}</span>
                    {i.shortcut && <span className={shortcut}>{i.shortcut}</span>}
                  </BaseAutocomplete.Item>
                )}
              </BaseAutocomplete.Collection>
            </BaseAutocomplete.Group>
          )}
        </BaseAutocomplete.List>
      </div>
      <div id={hintId} className="adv:flex adv:items-center adv:gap-1.5 adv:border-t adv:border-hairline adv:px-3.5 adv:py-2 adv:type-label adv:text-ink-muted">
        <Kbd>↑↓</Kbd> to move <Kbd>Enter</Kbd> to run <Kbd>Esc</Kbd> to close
      </div>
    </BaseAutocomplete.Root>
  );
}

export interface CommandDialogProps extends Omit<CommandProps, "onDone"> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}
/** The command palette: Command in a dialog near the top of the screen. Bind ⌘K / Ctrl+K in the app. */
export function CommandDialog({ open, onOpenChange, ...rest }: CommandDialogProps) {
  return (
    <BaseDialog.Root open={open} onOpenChange={onOpenChange}>
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className={backdrop} />
        <BaseDialog.Viewport className="adv:fixed adv:inset-0 adv:z-50 adv:flex adv:items-start adv:justify-center adv:px-3 adv:pt-[12vh]">
          <BaseDialog.Popup aria-label="Command palette"
            className={cx(overlaySurface, popMotion, "adv:w-full adv:max-w-140 adv:border adv:border-hairline adv:data-starting-style:scale-97 adv:data-ending-style:scale-97")}>
            <Command {...own(rest)} onDone={() => onOpenChange(false)} />
          </BaseDialog.Popup>
        </BaseDialog.Viewport>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}

/* ---------- Calendar ---------- */

const dayCell = "adv:size-9 adv:pointer-coarse:size-11";
const calendarClasses = {
  root: "adv:relative adv:w-fit adv:p-3 adv:text-ink",
  months: "adv:relative adv:flex adv:flex-wrap adv:gap-6",
  month: "adv:flex adv:flex-col adv:gap-2",
  nav: "adv:absolute adv:inset-x-0 adv:top-0 adv:flex adv:items-center adv:justify-between",
  button_previous: cx(iconButton, controlSquare.sm, "adv:rounded-full"),
  button_next: cx(iconButton, controlSquare.sm, "adv:rounded-full"),
  month_caption: "adv:flex adv:h-(--adv-control-sm) adv:pointer-coarse:h-(--adv-control-lg) adv:items-center adv:justify-center",
  caption_label: "adv:type-label",
  month_grid: "adv:border-collapse",
  weekdays: "",
  weekday: cx(dayCell, "adv:p-0 adv:type-label adv:font-normal adv:text-ink-muted"),
  week: "",
  day: cx(dayCell, "adv:p-0 adv:text-center"),
  day_button: cx(dayCell, focusRing, "adv:cursor-pointer adv:rounded-full adv:type-body-sm adv:tabular-nums adv:text-ink adv:hover:bg-surface-subtle"),
  today: "adv:[&>button]:shadow-[inset_0_0_0_1px_var(--adv-ink)]",
  selected: cx("adv:[&>button]:bg-ink adv:[&>button]:text-surface adv:[&>button]:hover:bg-ink adv:[&>button]:fc-selected"),
  range_middle: "adv:[&>button]:rounded-none adv:[&>button]:bg-surface-subtle adv:[&>button]:text-ink adv:[&>button]:hover:bg-surface-subtle adv:[&>button]:fc-selected",
  range_start: "", range_end: "",
  outside: "adv:[&>button]:text-ink-muted",
  disabled: "adv:[&>button]:cursor-not-allowed adv:[&>button]:text-ink-muted adv:[&>button]:opacity-50 adv:[&>button]:hover:bg-transparent",
  hidden: "adv:invisible",
  focused: "",
  chevron: "",
  footer: cx(text.help, "adv:pt-2"),
};

function Chevron({ orientation }: { orientation?: "up" | "down" | "left" | "right" }) {
  return <Icon name={orientation === "left" ? "chevron_left" : "chevron_right"} />;
}

/** react-day-picker's styling hooks: removed from the types and dropped at runtime. */
const calendarLocked = ["classNames", "styles", "components", "modifiersClassNames", "modifiersStyles", "unstyled"] as const;
/** react-day-picker props, minus the styling hooks. */
type DistOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;
export type CalendarProps = DistOmit<DayPickerProps, "className" | "style" | "classNames" | "styles" | "components" | "modifiersClassNames" | "modifiersStyles" | "unstyled">;

/**
 * Accessible name of a day button. It starts with the number the button shows ("21 December 2026, Monday"), so
 * voice control can target a day by what is on screen, and a screen reader still hears the full date.
 */
function dayLabel(date: Date, modifiers: { today?: boolean; selected?: boolean }) {
  const part = (o: Intl.DateTimeFormatOptions) => date.toLocaleDateString("en-GB", o);
  const label = `${date.getDate()} ${part({ month: "long" })} ${date.getFullYear()}, ${part({ weekday: "long" })}`;
  return `${label}${modifiers.today ? ", today" : ""}${modifiers.selected ? ", selected" : ""}`;
}

/** Month grid with mono weekday and caption labels. Selected day = black circle; today = ink ring. Weeks start on Monday. */
export function Calendar(props: CalendarProps) {
  return (
    <DayPicker weekStartsOn={1} showOutsideDays classNames={calendarClasses} components={{ Chevron }}
      formatters={{ formatWeekdayName: (d) => d.toLocaleDateString("en-GB", { weekday: "narrow" }) }}
      {...own(props as DayPickerProps, calendarLocked)}
      labels={{ labelDayButton: dayLabel, ...props.labels }} />
  );
}

/* ---------- Date picker ---------- */

export interface DatePickerProps {
  value: Date | undefined;
  onValueChange: (date: Date | undefined) => void;
  placeholder?: string;
  disabled?: boolean;
  /** Accessible name when the picker is not inside a Field with a label. */
  "aria-label"?: string;
  /** Days that cannot be picked, in react-day-picker matcher form. */
  disabledDays?: DayPickerProps["disabled"];
}

/** A picker trigger showing the date as "YYYY / MM / DD"; opens a Calendar. */
export function DatePicker({ value, onValueChange, placeholder = "YYYY / MM / DD", disabled, disabledDays, ...aria }: DatePickerProps) {
  const [open, setOpen] = React.useState(false);
  return (
    <BasePopover.Root open={open} onOpenChange={setOpen}>
      <BasePopover.Trigger disabled={disabled} className={cx(pickerTrigger, controlHeight.md, "adv:tabular-nums")} data-placeholder={value ? undefined : ""} {...aria}>
        <span className="adv:truncate">{value ? formatDate(value) : placeholder}</span>
        <Icon name="calendar_today" />
      </BasePopover.Trigger>
      <BasePopover.Portal>
        <BasePopover.Positioner className={positioner} side="bottom" align="start" sideOffset={4}>
          <BasePopover.Popup className={cx(popup, "adv:min-w-0")}>
            <Calendar mode="single" selected={value} defaultMonth={value} disabled={disabledDays}
              onSelect={(d: Date | undefined) => { onValueChange(d); setOpen(false); }} autoFocus />
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  );
}

/* ---------- Date range picker ---------- */

export interface DateRange { from: Date | undefined; to?: Date | undefined }

export interface DateRangePickerProps {
  value: DateRange | undefined;
  onValueChange: (range: DateRange | undefined) => void;
  placeholder?: string;
  disabled?: boolean;
  "aria-label"?: string;
  disabledDays?: DayPickerProps["disabled"];
}

/**
 * A start and end date in one trigger ("2027 / 01 / 01 – 2027 / 03 / 31"). Opens two months side by side; where
 * the popup has no room for two, they stack and it scrolls. Closes once both ends are picked.
 */
export function DateRangePicker({ value, onValueChange, placeholder = "Start – end", disabled, disabledDays, ...aria }: DateRangePickerProps) {
  const [open, setOpen] = React.useState(false);
  const label = value?.from ? `${formatDate(value.from)} – ${value.to ? formatDate(value.to) : "…"}` : placeholder;
  return (
    <BasePopover.Root open={open} onOpenChange={setOpen}>
      <BasePopover.Trigger disabled={disabled} className={cx(pickerTrigger, controlHeight.md, "adv:tabular-nums")} data-placeholder={value?.from ? undefined : ""} {...aria}>
        <span className="adv:truncate">{label}</span>
        <Icon name="date_range" />
      </BasePopover.Trigger>
      <BasePopover.Portal>
        <BasePopover.Positioner className={positioner} side="bottom" align="start" sideOffset={4} collisionPadding={8}>
          <BasePopover.Popup className={cx(popup, "adv:min-w-0 adv:max-w-(--available-width) adv:max-h-(--available-height) adv:overflow-y-auto")}>
            <Calendar mode="range" numberOfMonths={2} selected={value} defaultMonth={value?.from} disabled={disabledDays}
              onSelect={(r: DateRange | undefined) => { onValueChange(r); if (r?.from && r?.to && r.from.getTime() !== r.to.getTime()) setOpen(false); }} autoFocus />
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  );
}
