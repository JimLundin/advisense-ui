import * as React from "react";
import { Popover as BasePopover } from "@base-ui/react/popover";
import { DayPicker, type DayPickerProps } from "react-day-picker";
import {
  cx, controlHeight, controlSquare, text, focusRing,
  positioner, popup,
  pickerTrigger, iconButton, own } from "../recipes";
import { useStrings, type Strings } from "../provider";
import { Icon } from "./Icon";

/** Brand date format: "2026 / 12 / 21". Use it wherever a date is printed. */
export function formatDate(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()} / ${p(d.getMonth() + 1)} / ${p(d.getDate())}`;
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
function dayLabel(date: Date, modifiers: { today?: boolean; selected?: boolean }, t: Strings) {
  const part = (o: Intl.DateTimeFormatOptions) => date.toLocaleDateString(t.locale, o);
  const label = `${date.getDate()} ${part({ month: "long" })} ${date.getFullYear()}, ${part({ weekday: "long" })}`;
  return `${label}${modifiers.today ? `, ${t.today}` : ""}${modifiers.selected ? `, ${t.selected}` : ""}`;
}

/** Month grid with mono weekday and caption labels. Selected day = black circle; today = ink ring. Weeks start on Monday. */
export function Calendar(props: CalendarProps) {
  const t = useStrings();
  return (
    <DayPicker weekStartsOn={1} showOutsideDays classNames={calendarClasses} components={{ Chevron }}
      formatters={{ formatWeekdayName: (d) => d.toLocaleDateString(t.locale, { weekday: "narrow" }) }}
      {...own(props as DayPickerProps, calendarLocked)}
      labels={{ labelDayButton: (date, modifiers) => dayLabel(date, modifiers, t), ...props.labels }} />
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
export function DatePicker({ value, onValueChange, placeholder, disabled, disabledDays, ...aria }: DatePickerProps) {
  const t = useStrings();
  const [open, setOpen] = React.useState(false);
  return (
    <BasePopover.Root open={open} onOpenChange={setOpen}>
      <BasePopover.Trigger disabled={disabled} className={cx(pickerTrigger, controlHeight.md, "adv:tabular-nums")} data-placeholder={value ? undefined : ""} {...aria}>
        <span className="adv:truncate">{value ? formatDate(value) : placeholder ?? t.datePlaceholder}</span>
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
export function DateRangePicker({ value, onValueChange, placeholder, disabled, disabledDays, ...aria }: DateRangePickerProps) {
  const t = useStrings();
  const [open, setOpen] = React.useState(false);
  const label = value?.from ? `${formatDate(value.from)} – ${value.to ? formatDate(value.to) : "…"}` : placeholder ?? t.dateRangePlaceholder;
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
