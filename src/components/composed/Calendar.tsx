import * as React from "react";
import { Field as BaseField } from "@base-ui/react/field";
import { DayPicker, dateMatchModifiers, rangeContainsModifiers, type DayPickerProps } from "react-day-picker";
import { cx, controlHeight, controlSquare, text, focusRing, pickerTrigger, iconButton, focusRingWithin } from "../../recipes";
import { own, type PartProps } from "../../lock";
import { twoDigits } from "../../format";
import { useStrings, type Strings } from "../../provider";
import { useFillable, type FillControl } from "../../filling";
import { Icon } from "../base/Icon";
import { Button } from "../base/Button";
import { Popover, PopoverContent, PopoverTrigger } from "../base/Popover";

/** Brand date format: "2026 / 12 / 21". Use it wherever a date is printed. */
export function formatDate(d: Date): string {
  return `${d.getFullYear()} / ${twoDigits(d.getMonth() + 1)} / ${twoDigits(d.getDate())}`;
}

/* ---------- Calendar ---------- */

/*
 * A month is seven days of 36px, 44px on touch screens. Where its place is narrower (a side column, a phone) the month
 * takes the width there is and the days share it, so they stay round and never run out of the place.
 */
const monthWidth = "adv:w-63 adv:pointer-coarse:w-77 adv:max-w-full";
const dayCell = "adv:w-full adv:aspect-square";
/** The chosen day: black circle. */
const daySelected = "adv:[&>button]:bg-chosen adv:[&>button]:text-chosen-ink adv:[&>button]:hover:bg-chosen adv:[&>button]:fc-selected";
const calendarClasses = {
  root: "adv:relative adv:w-fit adv:max-w-full adv:p-3 adv:text-ink",
  months: "adv:relative adv:flex adv:flex-wrap adv:gap-6",
  month: cx(monthWidth, "adv:flex adv:flex-col adv:gap-2"),
  nav: "adv:absolute adv:inset-x-0 adv:top-0 adv:flex adv:items-center adv:justify-between",
  button_previous: cx(iconButton, controlSquare.sm, "adv:rounded-full"),
  button_next: cx(iconButton, controlSquare.sm, "adv:rounded-full"),
  month_caption: "adv:flex adv:h-(--adv-control-sm) adv:pointer-coarse:h-(--adv-control-lg) adv:items-center adv:justify-center",
  caption_label: "adv:inline-flex adv:items-center adv:gap-0.5 adv:type-label",
  /* Month and year jump: a native select laid over its label, so it opens the platform's own list. */
  dropdowns: "adv:flex adv:items-center adv:gap-2",
  dropdown_root: cx("adv:relative adv:inline-flex adv:items-center adv:rounded-pill adv:px-1.5 adv:py-1 adv:hover:bg-surface-subtle", focusRingWithin),
  dropdown: "adv:absolute adv:inset-0 adv:z-(--adv-layer-raised) adv:m-0 adv:size-full adv:cursor-pointer adv:appearance-none adv:border-0 adv:opacity-0",
  months_dropdown: "", years_dropdown: "",
  month_grid: "adv:w-full adv:table-fixed adv:border-collapse",
  weekdays: "",
  weekday: "adv:h-9 adv:pointer-coarse:h-11 adv:p-0 adv:text-center adv:type-label adv:font-normal adv:text-ink-muted",
  week: "",
  day: "adv:p-0 adv:text-center",
  day_button: cx(dayCell, focusRing, "adv:cursor-pointer adv:rounded-full adv:type-body-sm adv:tabular-nums adv:text-ink adv:hover:bg-surface-subtle"),
  today: "adv:[&>button]:shadow-[inset_0_0_0_1px_var(--adv-ink)]",
  selected: daySelected,
  range_middle: "", range_start: "", range_end: "",
  outside: "adv:[&>button]:text-ink-muted",
  disabled: "adv:[&>button]:cursor-not-allowed adv:[&>button]:text-ink-muted adv:[&>button]:opacity-50 adv:[&>button]:hover:bg-transparent",
  hidden: "adv:invisible",
  focused: "",
  chevron: "",
  footer: cx(text.help, "adv:pt-2"),
};

/**
 * In a range every day from start to end is "selected", so the black circle belongs to the two ends only, and the
 * days between them are a quiet band with ink text. (One shared `selected` style made those days white on pale grey.)
 */
const rangeClasses = {
  ...calendarClasses,
  selected: "",
  range_start: daySelected,
  range_end: daySelected,
  range_middle: "adv:[&>button]:rounded-none adv:[&>button]:bg-surface-subtle adv:[&>button]:text-ink adv:[&>button]:fc-selected",
};

const chevrons = { left: "chevron_left", right: "chevron_right", up: "expand_less", down: "expand_more" } as const;
function Chevron({ orientation = "right" }: { orientation?: keyof typeof chevrons }) {
  return <Icon name={chevrons[orientation]} size={orientation === "down" ? 16 : undefined} />;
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

/**
 * Month grid with mono weekday and caption labels. Selected day = black circle; today = ink ring. Weeks start on
 * Monday. The month and the year in the caption are lists, so a date years away is two choices, not sixty presses of
 * the arrow. Every month has six weeks, so the arrows and the days stay where they are from one month to the next.
 * They reach from 100 years back to 10 years ahead; set `startMonth` and `endMonth` for another span.
 */
export function Calendar(props: CalendarProps) {
  const t = useStrings();
  const year = new Date().getFullYear();
  return (
    <DayPicker weekStartsOn={1} showOutsideDays fixedWeeks classNames={props.mode === "range" ? rangeClasses : calendarClasses} components={{ Chevron }}
      captionLayout="dropdown" startMonth={new Date(year - 100, 0)} endMonth={new Date(year + 10, 11)}
      formatters={{
        formatWeekdayName: (d) => d.toLocaleDateString(t.locale, { weekday: "narrow" }),
        formatMonthDropdown: (d) => d.toLocaleDateString(t.locale, { month: "long" }),
      }}
      {...own(props as DayPickerProps, calendarLocked)}
      labels={{
        labelDayButton: (date, modifiers) => dayLabel(date, modifiers, t),
        labelMonthDropdown: () => t.month, labelYearDropdown: () => t.year,
        labelPrevious: () => t.previousMonth, labelNext: () => t.nextMonth,
        ...props.labels,
      }} />
  );
}

/* ---------- Date pickers ---------- */

/** "2026-12-21": the value a date submits with its form, in local time. */
function isoDate(d: Date): string {
  return `${d.getFullYear()}-${twoDigits(d.getMonth() + 1)}-${twoDigits(d.getDate())}`;
}

/** The same read back. Undefined for a day that is not in the calendar ("2026-02-30"). */
function dayFrom(text: unknown): Date | undefined {
  const [, y, m, d] = (typeof text === "string" && /^(\d{4})-(\d{2})-(\d{2})$/.exec(text.trim())) || [];
  const day = new Date(Number(y), Number(m) - 1, Number(d));
  return y && isoDate(day) === `${y}-${m}-${d}` ? day : undefined;
}
/** What a picker tells the Form around it, besides its value. */
const asField = ({ name, required, disabled, "aria-label": label }: PickerFieldProps, type: FillControl["type"]) => ({ type, name, required, label, off: disabled });

/** What both pickers take as a form control. */
interface PickerFieldProps extends PartProps {
  /** Shown when no date is chosen. Default: the provider's text. */
  placeholder?: string;
  /** Shows the value but does not open. */
  disabled?: boolean;
  /** Field name: the value is submitted with the form under it. */
  name?: string;
  /** The form cannot be submitted without a value, and the value cannot be cleared in the calendar. */
  required?: boolean;
  /** Accessible name when the picker is not inside a Field with a label. */
  "aria-label"?: string;
  /** Days that cannot be picked, in react-day-picker matcher form. */
  disabledDays?: DayPickerProps["disabled"];
}

interface PickerFrameProps extends PartProps, Pick<PickerFieldProps, "disabled" | "name" | "required" | "aria-label"> {
  /** What the form receives; "" when there is no value. */
  formValue: string;
  /** Text in the trigger. */
  label: string;
  icon: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Shown under the calendar when there is something to clear. */
  onClear?: () => void;
  children: React.ReactNode;
}

/** What one presses to open the calendar: the box of an Input, with the chosen date in it. */
const PickerButton = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(function PickerButton(props, ref) {
  return <button type="button" ref={ref} className={cx(pickerTrigger, controlHeight.md, "adv:tabular-nums")} {...own(props)} />;
});

/**
 * The frame both date pickers share. The trigger is a button, and a button holds no form value, so the value lives
 * in an input laid invisibly under it. That input is the Field's control: it carries `name`, `required`, the
 * validation state and the Field's label, and the trigger shows them. Focus sent to the input (by a failed
 * submit) goes on to the trigger.
 */
function PickerFrame({ formValue, label, icon, open, onOpenChange, onClear, disabled, name, required, id, children, ...rest }: PickerFrameProps) {
  const t = useStrings();
  const trigger = React.useRef<HTMLButtonElement>(null);
  const valueId = React.useId();
  return (
    <Popover open={open} onOpenChange={(next) => onOpenChange(next)}>
      <span data-adv-small="button" className="adv:relative adv:block">
        <BaseField.Control id={id} name={name} required={required} disabled={disabled} value={formValue}
          render={(control) => {
            const { id: fieldId, "aria-labelledby": labelledBy, "aria-describedby": describedBy, "aria-invalid": ariaInvalid, onFocus, ...input } = control;
            /* The Field around it can be the one that is disabled. */
            const locked = (input as React.ComponentProps<"input">).disabled;
            return (
              <>
                <input {...input} tabIndex={-1} aria-hidden
                  className="adv:pointer-events-none adv:absolute adv:inset-x-0 adv:bottom-0 adv:m-0 adv:h-px adv:w-full adv:border-0 adv:p-0 adv:opacity-0"
                  onFocus={(e) => { onFocus?.(e); trigger.current?.focus(); }} />
                <PopoverTrigger ref={trigger} id={fieldId} disabled={locked} render={<PickerButton />}
                  data-placeholder={formValue ? undefined : ""} data-invalid={(control as { "data-invalid"?: "" })["data-invalid"]}
                  aria-invalid={ariaInvalid} aria-describedby={describedBy} aria-required={required || undefined}
                  aria-labelledby={labelledBy ? `${labelledBy} ${valueId}` : undefined} {...own(rest)}>
                  <span id={valueId} className="adv:truncate">{label}</span>
                  <Icon name={icon} />
                </PopoverTrigger>
              </>
            );
          }} />
      </span>
      <PopoverContent size="content" align="start" sideOffset={4}>
        {children}
        {onClear && (
          <div className="adv:flex adv:justify-end adv:border-t adv:border-hairline adv:p-2">
            <Button variant="ghost" size="sm" onClick={onClear}>{t.clear}</Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}

/**
 * A value the app may own. Unlike useControlled, "no value" is a real value here (an empty date), so the picker is
 * controlled when the `value` prop is passed at all, even as undefined.
 */
function usePickerValue<T>(props: { value?: T; defaultValue?: T; onValueChange?: (next: T | undefined) => void }): [T | undefined, (next: T | undefined) => void] {
  const [inner, setInner] = React.useState(props.defaultValue);
  const controlled = "value" in props;
  return [controlled ? props.value : inner, (next) => { if (!controlled) setInner(next); props.onValueChange?.(next); }];
}

export interface DatePickerProps extends PickerFieldProps {
  /** The date, owned by the app. Pass `undefined` for "no date"; leave the prop out to let the picker keep it. */
  value?: Date | undefined;
  /** Starting date when the picker keeps the value itself. A Form's reset returns to it. */
  defaultValue?: Date;
  /** Called with the date a person picks, or undefined when it is cleared. */
  onValueChange?: (date: Date | undefined) => void;
}

/**
 * A picker trigger showing the date as "YYYY / MM / DD"; opens a Calendar. A form control like any other: inside a
 * Field it takes the label, `required` and the error; with `name` its value is submitted as "2026-12-21".
 */
export function DatePicker(props: DatePickerProps) {
  const { value: _value, defaultValue: _defaultValue, onValueChange: _onValueChange, placeholder, disabledDays, ...frame } = props;
  const t = useStrings();
  const [value, setValue] = usePickerValue<Date>(props);
  const [open, setOpen] = React.useState(false);
  const { touched } = useFillable({
    ...asField(props, "date"), read: () => (value ? isoDate(value) : null),
    write: (answer) => {
      const day = dayFrom(answer);
      if (answer !== null && (!day || (disabledDays && dateMatchModifiers(day, disabledDays)))) return false;
      setValue(day);
      return true;
    },
  });
  /* The chosen day again changes nothing: the picker just closes. Only Clear empties it. */
  const pick = (d: Date | undefined) => { if (!(d && value && isoDate(d) === isoDate(value))) { touched(); setValue(d); } setOpen(false); };
  return (
    <PickerFrame {...frame} formValue={value ? isoDate(value) : ""} label={value ? formatDate(value) : placeholder ?? t.datePlaceholder}
      icon="calendar_today" open={open} onOpenChange={setOpen} onClear={value && !props.required ? () => pick(undefined) : undefined}>
      <Calendar mode="single" required selected={value} defaultMonth={value} disabled={disabledDays}
        onSelect={pick} autoFocus />
    </PickerFrame>
  );
}

/* ---------- Date range picker ---------- */

export interface DateRange {
  /** First day. */
  from: Date | undefined;
  /** Last day, the same as `from` for a range of one day. */
  to?: Date | undefined;
}

export interface DateRangePickerProps extends PickerFieldProps {
  /** The range, owned by the app. Pass `undefined` for "no dates"; leave the prop out to let the picker keep it. */
  value?: DateRange | undefined;
  /** Starting range when the picker keeps the value itself. A Form's reset returns to it. */
  defaultValue?: DateRange;
  /** Called with a complete range (both ends), or undefined when it is cleared. Never with half a range. */
  onValueChange?: (range: DateRange | undefined) => void;
}

/**
 * A start and end date in one trigger ("2027 / 01 / 01 – 2027 / 03 / 31"). Opens two months side by side; where
 * the popup has no room for two, they stack and it scrolls. Each opening picks a fresh range: the first press is the
 * start, the second the end (in either order; the same day twice is a one-day range), and then it closes. A range never runs
 * across `disabledDays`: a second press beyond one starts over from that day. Closing
 * before the second press keeps the range it had. With `name` the value is submitted as "2027-01-01/2027-03-31".
 */
export function DateRangePicker(props: DateRangePickerProps) {
  const { value: _value, defaultValue: _defaultValue, onValueChange: _onValueChange, placeholder, disabledDays, ...frame } = props;
  const t = useStrings();
  const [value, setValue] = usePickerValue<DateRange>(props);
  const [open, setOpen] = React.useState(false);
  /** The first end of the range being picked, until the second press. */
  const [start, setStart] = React.useState<Date>();
  const complete = value?.from && value.to ? value : undefined;
  const formValue = complete ? `${isoDate(complete.from!)}/${isoDate(complete.to!)}` : "";
  const { touched } = useFillable({
    ...asField(props, "dateRange"), read: () => formValue || null,
    write: (answer) => {
      if (answer === null) { setValue(undefined); return true; }
      const [from, to] = String(answer).split("/").map(dayFrom);
      if (!from || !to || to < from || (disabledDays && rangeContainsModifiers({ from, to }, disabledDays))) return false;
      setValue({ from, to });
      return true;
    },
  });
  const shown = start ? { from: start, to: undefined } : complete;
  const label = shown?.from ? `${formatDate(shown.from)} – ${shown.to ? formatDate(shown.to) : "…"}` : placeholder ?? t.dateRangePlaceholder;
  const close = () => { setStart(undefined); setOpen(false); };
  const press = (day: Date) => {
    if (!start) return setStart(day);
    const range = day < start ? { from: day, to: start } : { from: start, to: day };
    /* A day that can't be picked lies between: the range can't be, either, so this press is a new start. */
    if (disabledDays && rangeContainsModifiers(range, disabledDays)) return setStart(day);
    touched();
    setValue(range);
    close();
  };
  return (
    <PickerFrame {...frame} formValue={formValue} label={label} icon="date_range"
      open={open} onOpenChange={(o) => (o ? setOpen(true) : close())}
      onClear={complete && !start && !props.required ? () => { touched(); setValue(undefined); close(); } : undefined}>
      <Calendar mode="range" numberOfMonths={2} selected={shown} defaultMonth={shown?.from} disabled={disabledDays}
        onSelect={(_range: DateRange | undefined, day: Date) => press(day)} autoFocus />
    </PickerFrame>
  );
}
