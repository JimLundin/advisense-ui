import * as React from "react";
import { Field as BaseField } from "@base-ui/react/field";
import { Fieldset as BaseFieldset } from "@base-ui/react/fieldset";
import { Form as BaseForm } from "@base-ui/react/form";
import { Input as BaseInput } from "@base-ui/react/input";
import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { CheckboxGroup as BaseCheckboxGroup } from "@base-ui/react/checkbox-group";
import { Radio as BaseRadio } from "@base-ui/react/radio";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import { Switch as BaseSwitch } from "@base-ui/react/switch";
import { Select as BaseSelect } from "@base-ui/react/select";
import { Slider as BaseSlider } from "@base-ui/react/slider";
import { NumberField as BaseNumberField } from "@base-ui/react/number-field";
import { OTPField as BaseOTPField } from "@base-ui/react/otp-field";
import { Toggle as BaseToggle } from "@base-ui/react/toggle";
import { ToggleGroup as BaseToggleGroup } from "@base-ui/react/toggle-group";
import {
  cx, type Locked, controlBox, controlHeight, focusRing, motion, text, pill, disabled,
  popup, positioner, listItem, listLabel, listSeparator, listPadding,
  choiceBox, choiceLabel, segmentedTrack, segmentedItem, segmentedOn, listPopup, optionItem, optionIndicator, pickerTrigger,
  controlGroup, groupInput, controlSquare, own } from "../recipes";
import { Icon } from "./Icon";

/* ---------- Form and Field: layout + validation ---------- */

/** Form with Base UI validation: fields validate on submit, then live; `errors` shows server errors by field name. */
export function Form(props: Locked<React.ComponentProps<typeof BaseForm>>) {
  return <BaseForm className="adv:flex adv:flex-col adv:gap-6" {...own(props)} />;
}

export interface FieldProps extends Locked<BaseField.Root.Props> {
  /** Visible label in sentence case. Required: a placeholder is not a label. */
  label: string;
  /** Help text under the control. */
  description?: string;
  /** Error message to show now (e.g. from the server). Validation messages from `validate` or native constraints show automatically. */
  error?: string;
  /** Adds "(optional)" to the label. Mark the optional fields, not the required ones. */
  optional?: boolean;
  children: React.ReactNode;
}

/** The one layout every form control uses: mono label, control, help text, error. Wraps Input, Textarea, Select, NumberField, InputOTP, Slider… */
export function Field({ label, description, error, optional, invalid, children, ...rest }: FieldProps) {
  return (
    <BaseField.Root className="adv:flex adv:min-w-0 adv:flex-col adv:gap-1.5" invalid={invalid ?? (error ? true : undefined)} {...own(rest)}>
      <BaseField.Label className={text.fieldLabel}>
        {label}
        {optional && <span className={cx("adv:font-normal", text.muted)}> (optional)</span>}
      </BaseField.Label>
      {children}
      {description && <BaseField.Description className={text.help}>{description}</BaseField.Description>}
      <BaseField.Error className={cx(text.error, "adv:flex adv:items-center adv:gap-1.5")} match={error ? true : undefined}>
        <Icon name="error" size={16} />
        {error}
      </BaseField.Error>
    </BaseField.Root>
  );
}

/** A label for a control outside Field. */
export function Label(props: Locked<React.LabelHTMLAttributes<HTMLLabelElement>>) {
  return <label className={text.fieldLabel} {...own(props)} />;
}

/* ---------- Input and InputGroup ---------- */

/**
 * A text box with parts attached: icons, units, prefixes and buttons inside one frame. The frame takes focus and
 * invalid state from its input. Compose InputGroupAddon (start or end) and one InputGroupInput.
 */
export function InputGroup({ children }: { children: React.ReactNode }) {
  return <div className={cx(controlGroup, controlHeight.md)}>{children}</div>;
}

export interface InputGroupAddonProps {
  /** Side of the input. Default "start". */
  align?: "start" | "end";
  /** An Icon, a short text ("https://", "SEK", "kg"), or ghost Buttons at size sm. */
  children: React.ReactNode;
}
/** Content at the start or end of an InputGroup. Text and icons are muted; Buttons keep their own look. */
export function InputGroupAddon({ align = "start", children }: InputGroupAddonProps) {
  return (
    <span className={cx("adv:flex adv:h-full adv:flex-none adv:items-center adv:gap-1 adv:whitespace-nowrap", text.muted,
      align === "start" ? "adv:order-first adv:pl-3 adv:-mr-2" : "adv:order-last adv:pr-1 adv:-ml-2")}>
      {children}
    </span>
  );
}

/** The input inside an InputGroup. Takes every Input prop. */
export const InputGroupInput = React.forwardRef<HTMLInputElement, Locked<BaseInput.Props>>(function InputGroupInput(props, ref) {
  return <BaseInput ref={ref} className={groupInput} {...own(props)} />;
});

export interface InputProps extends Locked<BaseInput.Props> {
  /** Material Symbols name inside the field on the left, e.g. "search". Shorthand for an InputGroup with one icon addon. */
  icon?: string;
}
/** Single-line text input: square, control-md tall. Put it inside Field for its label and messages. */
export const Input = React.forwardRef<HTMLInputElement, InputProps>(function Input({ icon, ...rest }, ref) {
  if (!icon) return <BaseInput ref={ref} className={cx(controlBox, controlHeight.md, "adv:w-full")} {...own(rest)} />;
  return (
    <InputGroup>
      <InputGroupAddon><Icon name={icon} /></InputGroupAddon>
      <InputGroupInput ref={ref} {...own(rest)} />
    </InputGroup>
  );
});

/** Multi-line text input in the same box as Input. */
export const Textarea = React.forwardRef<HTMLTextAreaElement, Locked<React.TextareaHTMLAttributes<HTMLTextAreaElement>>>(function Textarea({ rows = 4, ...rest }, ref) {
  return <BaseField.Control render={<textarea ref={ref} rows={rows} />} className={cx(controlBox, "adv:w-full adv:resize-y adv:py-2.5")} {...own(rest as object)} />;
});

/* ---------- Select ---------- */

/** Root. Pass `items` ({ value, label }[] or a value→label record) so the closed trigger shows the label, not the raw value. */
export const Select = BaseSelect.Root;
export interface SelectTriggerProps extends Locked<BaseSelect.Trigger.Props> {
  /** Text shown when nothing is selected. */
  placeholder?: string;
}
/** The closed select: TextField box with the value and a chevron. */
export function SelectTrigger({ placeholder, ...rest }: SelectTriggerProps) {
  return (
    <BaseSelect.Trigger className={cx(pickerTrigger, controlHeight.md)} {...own(rest)}>
      <BaseSelect.Value placeholder={placeholder} className="adv:truncate" />
      <BaseSelect.Icon className="adv:flex adv:text-ink"><Icon name="expand_more" /></BaseSelect.Icon>
    </BaseSelect.Trigger>
  );
}
/** The list of options. Opens over the trigger with the selected option aligned to it (as native selects do). */
export function SelectContent({ children, ...rest }: Locked<BaseSelect.Popup.Props>) {
  return (
    <BaseSelect.Portal>
      <BaseSelect.Positioner className={positioner} sideOffset={4}>
        <BaseSelect.Popup className={listPopup} {...own(rest)}>
          <BaseSelect.List>{children}</BaseSelect.List>
        </BaseSelect.Popup>
      </BaseSelect.Positioner>
    </BaseSelect.Portal>
  );
}
export function SelectItem({ children, ...rest }: Locked<BaseSelect.Item.Props>) {
  return (
    <BaseSelect.Item className={optionItem} {...own(rest)}>
      <BaseSelect.ItemText>{children}</BaseSelect.ItemText>
      <BaseSelect.ItemIndicator className={optionIndicator}><Icon name="check" size={16} /></BaseSelect.ItemIndicator>
    </BaseSelect.Item>
  );
}
export const SelectGroup = BaseSelect.Group as React.ComponentType<Locked<BaseSelect.Group.Props>>;
export function SelectLabel(props: Locked<BaseSelect.GroupLabel.Props>) {
  return <BaseSelect.GroupLabel className={listLabel} {...own(props)} />;
}
export function SelectSeparator(props: Locked<BaseSelect.Separator.Props>) {
  return <BaseSelect.Separator className={listSeparator} {...own(props)} />;
}

/* ---------- Checkbox, radio, switch ---------- */

interface ChoiceText {
  /** Label beside the control. Omit only when the control is labelled elsewhere (then pass aria-label). */
  label?: string;
  /** Quiet second line under the label. */
  description?: string;
}
function ChoiceText({ label, description }: ChoiceText) {
  if (!label) return null;
  return (
    <span>
      {label}
      {description && <span className={cx("adv:block", text.help)}>{description}</span>}
    </span>
  );
}

export interface CheckboxProps extends ChoiceText, Locked<BaseCheckbox.Root.Props> {}
/** Square checkbox, black when checked; supports the indeterminate state. */
export function Checkbox({ label, description, ...rest }: CheckboxProps) {
  return (
    <label className={choiceLabel}>
      <BaseCheckbox.Root className={choiceBox} {...own(rest)}>
        <BaseCheckbox.Indicator className="adv:flex">
          {rest.indeterminate ? <Icon name="remove" size={16} /> : <Icon name="check" size={16} />}
        </BaseCheckbox.Indicator>
      </BaseCheckbox.Root>
      <ChoiceText label={label} description={description} />
    </label>
  );
}
/** Holds several checkboxes that share one array value (pass `value` on each Checkbox). */
export function CheckboxGroup(props: Locked<React.ComponentProps<typeof BaseCheckboxGroup>>) {
  return <BaseCheckboxGroup className="adv:flex adv:flex-col adv:gap-2" {...own(props)} />;
}

/** One of a set of choices. Use inside RadioGroup. */
export interface RadioProps extends ChoiceText, Locked<BaseRadio.Root.Props> {}
export function Radio({ label, description, ...rest }: RadioProps) {
  return (
    <label className={choiceLabel}>
      <BaseRadio.Root className={cx(choiceBox, "adv:rounded-full")} {...own(rest)}>
        <BaseRadio.Indicator className="adv:block adv:size-2 adv:rounded-full adv:bg-surface adv:data-unchecked:hidden" />
      </BaseRadio.Root>
      <ChoiceText label={label} description={description} />
    </label>
  );
}
/** Exactly one choice of a few. Arrow keys move between options. */
export function RadioGroup(props: Locked<React.ComponentProps<typeof BaseRadioGroup>>) {
  return <BaseRadioGroup className="adv:flex adv:flex-col adv:gap-2" {...own(props)} />;
}

export interface FieldsetProps extends Locked<BaseFieldset.Root.Props> {
  legend: string;
  description?: string;
}
/** A titled group of related controls: a CheckboxGroup, a RadioGroup, or several Fields. */
export function Fieldset({ legend, description, children, ...rest }: FieldsetProps) {
  return (
    <BaseFieldset.Root className="adv:m-0 adv:flex adv:flex-col adv:gap-2 adv:border-0 adv:p-0" {...own(rest)}>
      <BaseFieldset.Legend className={cx(text.fieldLabel, "adv:mb-1 adv:p-0")}>{legend}</BaseFieldset.Legend>
      {description && <p className={cx(text.help, "adv:-mt-1")}>{description}</p>}
      {children}
    </BaseFieldset.Root>
  );
}

export interface SwitchProps extends Locked<BaseSwitch.Root.Props> { label: string }
/** On/off toggle for settings that apply at once. On = black track, light-green knob, in both themes: on the dark
 *  theme's white ink the knob would be 1.2:1, so the track is fixed black and the ink border outlines it. */
export function Switch({ label, ...rest }: SwitchProps) {
  return (
    <label className={cx(choiceLabel, "adv:items-center")}>
      <BaseSwitch.Root className={cx("adv:relative adv:flex adv:h-6 adv:w-10 adv:flex-none adv:cursor-pointer adv:rounded-pill adv:border adv:border-control-border adv:bg-surface adv:p-0.75", motion,
        "adv:data-checked:border-ink adv:data-checked:bg-black adv:data-checked:fc-selected adv:data-disabled:cursor-not-allowed adv:data-disabled:opacity-50", focusRing)} {...own(rest)}>
        <BaseSwitch.Thumb className="adv:size-4 adv:rounded-full adv:bg-ink-muted adv:fc-mark adv:transition-transform adv:duration-150 adv:data-checked:translate-x-4 adv:data-checked:bg-light-green adv:data-checked:fc-mark-selected adv:motion-reduce:transition-none" />
      </BaseSwitch.Root>
      {label}
    </label>
  );
}

/* ---------- Slider, number field, one-time code ---------- */

export interface SliderProps extends Locked<BaseSlider.Root.Props> {
  /** Accessible name; shown above the track with the current value. */
  label: string;
  /** Shows the value on the right of the label. Default true. */
  showValue?: boolean;
}
/** Pick a value or a range on a scale. Black track fill, square-cornered thumb in ink. */
export function Slider({ label, showValue = true, ...rest }: SliderProps) {
  const values = Array.isArray(rest.value ?? rest.defaultValue) ? (rest.value ?? rest.defaultValue) as number[] : [0];
  return (
    <BaseSlider.Root className="adv:flex adv:w-full adv:flex-col adv:gap-2" {...own(rest)}>
      <div className="adv:flex adv:justify-between">
        <BaseSlider.Label className={text.fieldLabel}>{label}</BaseSlider.Label>
        {showValue && <BaseSlider.Value className={text.fieldLabel} />}
      </div>
      <BaseSlider.Control className="adv:flex adv:h-5 adv:w-full adv:touch-none adv:items-center">
        <BaseSlider.Track className="adv:relative adv:h-1 adv:w-full adv:bg-track">
          <BaseSlider.Indicator className="adv:bg-ink adv:fc-mark" />
          {values.map((_, i) => (
            <BaseSlider.Thumb key={i} index={values.length > 1 ? i : undefined}
              className={cx("adv:size-4 adv:rounded-full adv:border-2 adv:border-ink adv:bg-surface adv:has-[:focus-visible]:outline-solid adv:has-[:focus-visible]:outline-2 adv:has-[:focus-visible]:outline-offset-2 adv:has-[:focus-visible]:outline-focus-ring")} />
          ))}
        </BaseSlider.Track>
      </BaseSlider.Control>
    </BaseSlider.Root>
  );
}

const stepButton = cx("adv:grid adv:h-full adv:w-10 adv:flex-none adv:cursor-pointer adv:place-items-center adv:border-control-border adv:bg-surface adv:text-ink adv:hover:bg-surface-subtle adv:data-disabled:cursor-not-allowed adv:data-disabled:text-ink-muted", focusRing);
/** Numeric input with − and + steppers. Put it inside Field. */
export function NumberField(props: Locked<BaseNumberField.Root.Props>) {
  return (
    <BaseNumberField.Root {...own(props)}>
      <BaseNumberField.Group className={cx("adv:flex adv:border adv:border-control-border adv:hover:border-ink", controlHeight.md)}>
        <BaseNumberField.Decrement className={cx(stepButton, "adv:border-r")} aria-label="Decrease"><Icon name="remove" /></BaseNumberField.Decrement>
        <BaseNumberField.Input className="adv:min-w-0 adv:flex-1 adv:bg-surface adv:px-3 adv:text-center adv:type-body-ui adv:text-ink adv:tabular-nums adv:outline-none adv:focus-visible:outline-solid adv:focus-visible:outline-2 adv:focus-visible:outline-focus-ring" />
        <BaseNumberField.Increment className={cx(stepButton, "adv:border-l")} aria-label="Increase"><Icon name="add" /></BaseNumberField.Increment>
      </BaseNumberField.Group>
    </BaseNumberField.Root>
  );
}

export interface InputOTPProps extends Locked<BaseOTPField.Root.Props> {
  /** Characters, usually 6. A separator is drawn in the middle for even lengths. */
  length: number;
}
/** One-time code entry, one square per character, in Source Code Pro. Paste fills every box. */
export function InputOTP({ length, ...rest }: InputOTPProps) {
  const half = length % 2 === 0 ? length / 2 : -1;
  return (
    <BaseOTPField.Root length={length} className="adv:flex adv:items-center adv:gap-2" {...own(rest)}>
      {Array.from({ length }, (_, i) => (
        <React.Fragment key={i}>
          {i === half && <BaseOTPField.Separator className="adv:h-px adv:w-3 adv:bg-ink" />}
          <BaseOTPField.Input aria-label={i === 0 ? undefined : `Character ${i + 1} of ${length}`}
            className={cx(controlBox, controlSquare.lg, "adv:px-0 adv:text-center adv:type-headline-xs adv:font-mono")} />
        </React.Fragment>
      ))}
    </BaseOTPField.Root>
  );
}

/* ---------- Toggle, toggle group ---------- */

export interface ToggleProps extends Locked<BaseToggle.Props> {
  /** Material Symbols name. With no children, the toggle is icon-only and needs aria-label. */
  icon?: string;
}
/** A pill that stays pressed: filter chips, "Show archived". Pressed = black. */
export function Toggle({ icon, children, ...rest }: ToggleProps) {
  return (
    <BaseToggle className={cx(pill, text.fieldLabel, focusRing, motion, "adv:h-6.5 adv:cursor-pointer adv:gap-1 adv:border adv:border-control-border adv:px-3 adv:hover:border-ink",
      "adv:data-pressed:border-ink adv:data-pressed:bg-ink adv:data-pressed:text-surface adv:data-pressed:fc-selected", disabled)} {...own(rest)}>
      {icon && <Icon name={icon} size={16} />}
      {children}
    </BaseToggle>
  );
}
/** Segmented control: one (or with `multiple`, several) of a few options. Items are ToggleGroupItem. */
export function ToggleGroup(props: Locked<React.ComponentProps<typeof BaseToggleGroup>>) {
  return <BaseToggleGroup className={segmentedTrack} {...own(props)} />;
}
export function ToggleGroupItem({ icon, children, ...rest }: ToggleProps) {
  return (
    <BaseToggle className={cx(segmentedItem, segmentedOn, "adv:gap-1.5")} {...own(rest)}>
      {icon && <Icon name={icon} size={16} />}
      {children}
    </BaseToggle>
  );
}
