import * as React from "react";
import type { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { CheckboxGroup as BaseCheckboxGroup } from "@base-ui/react/checkbox-group";
import type { Radio as BaseRadio } from "@base-ui/react/radio";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import { Switch as BaseSwitch } from "@base-ui/react/switch";
import { Field as BaseField } from "@base-ui/react/field";
import { cx, focusRing, motion, text, choiceLabel, choiceLine, touchTarget, ownWidth } from "../../recipes";
import { own, type Locked } from "../../lock";
import { InFieldContext } from "../../contexts";
import { ChoicesContext, choiceFor, choicesFor, inputAfter, itemKey, toOptions, useChoices, useFillable, useOwnValue, useTellChoice } from "../../filling";
import { useMergedRef } from "../../hooks";
import { CheckMark, FilledMark, RadioMark } from "./Marks";

/* ---------- Checkbox, radio, switch ---------- */

interface ChoiceText {
  /** Label beside the control. Omit only when the control is labelled elsewhere (then pass aria-label). */
  label?: string;
  /** Quiet second line under the label. */
  description?: string;
}
/**
 * The label that wraps a checkbox or radio. With its own text it is a Field item: the control is named by that text
 * ("I accept the terms"), and the label of a Field around it names the group or stays a heading, instead of
 * replacing the name of every option in it.
 */
function ChoiceLabel({ own: hasText, children }: { own: boolean; children: React.ReactNode }) {
  const inField = React.useContext(InFieldContext);
  /* Without text the box alone is the target: on touch screens the label around it is made large enough, on the side its place names, without moving the box off the line it is on. */
  if (!hasText) return <label className={cx(choiceLine, ownWidth, "adv:[justify-content:var(--adv-choice-side,start)] adv:pointer-coarse:py-3 adv:pointer-coarse:-my-3 adv:pointer-coarse:min-w-11")}>{children}</label>;
  if (!inField) return <label className={cx(choiceLabel, ownWidth)}>{children}</label>;
  return <BaseField.Item className={cx(choiceLabel, ownWidth)} render={<label />}>{children}</BaseField.Item>;
}
function ChoiceText({ label, description, filled }: ChoiceText & { filled?: boolean }) {
  if (!label) return null;
  return (
    <span className="adv:min-w-0">
      {label}
      {filled && <FilledMark />}
      {description && <span className={cx("adv:block", text.help)}>{description}</span>}
    </span>
  );
}

export interface CheckboxProps extends ChoiceText, Locked<BaseCheckbox.Root.Props> {
  /** Keeps it from the AI that fills in forms (`onFill`): whether it is on is not sent, and only the person changes it. For a whole group: `hideFill` on the Fieldset. */
  hideFill?: boolean;
}
/** A box or switch that is on or off, as a field of the Form around it. */
function useFillableSwitch(props: Pick<BaseCheckbox.Root.Props, "name" | "disabled" | "readOnly" | "required"> & { "aria-label"?: string }, label: string | undefined, description: string | undefined, ref: React.Ref<HTMLElement> | undefined, off = false) {
  const el = React.useRef<HTMLElement>(null);
  const both = useMergedRef(ref, el);
  const input = () => inputAfter(el.current, "checkbox");
  const { touched, filled } = useFillable({
    type: "yesNo", name: props.name, label: label ?? props["aria-label"], description, required: props.required, ownLabel: !!label,
    off: off || props.disabled || props.readOnly,
    read: () => input()?.checked ?? false,
    write: (answer) => {
      const on = answer === true || answer === "true" ? true : answer === false || answer === "false" || answer === null ? false : undefined;
      if (on === undefined || !input()) return false;
      /* A press on it, so that Base UI, the group and the app hear of it as always. */
      if (input()!.checked !== on) input()!.click();
      return true;
    },
  });
  return { touched, filled: filled && !!label, ref: both };
}
/** Square checkbox, black when checked; supports the indeterminate state. */
export const Checkbox = React.forwardRef<HTMLElement, CheckboxProps>(function Checkbox({ label, description, hideFill, ...rest }, ref) {
  /* In a group it is one of the group's choices; alone it is a field of its own. */
  const grouped = React.useContext(ChoicesContext) !== null;
  useTellChoice(grouped && !rest.parent && !rest.disabled && rest.value !== undefined ? { item: rest.value, value: itemKey(rest.value), label: label ?? itemKey(rest.value), description } : undefined);
  const { touched, filled, ref: both } = useFillableSwitch(rest, label, description, ref, grouped || hideFill);
  return (
    <ChoiceLabel own={!!label}>
      <CheckMark {...own(rest)} ref={both} onCheckedChange={(on, details) => { touched(); rest.onCheckedChange?.(on, details); }} />
      <ChoiceText label={label} description={description} filled={filled} />
    </ChoiceLabel>
  );
});
/** Holds several checkboxes that share one array value (pass `value` on each Checkbox). */
export function CheckboxGroup(props: Locked<React.ComponentProps<typeof BaseCheckboxGroup>>) {
  const { value: given, defaultValue, onValueChange, disabled } = props;
  const [told, choices] = useChoices();
  const { value, set, fill } = useOwnValue<string[]>(given, defaultValue ?? [], onValueChange);
  const { touched } = useFillable({
    type: "choices", label: props["aria-label"], off: disabled, options: () => toOptions(choices()), read: () => value,
    write: (answer) => {
      const found = answer === null ? [] : choicesFor(choices(), answer);
      if (found) fill(found.map((c) => c.item as string));
      return !!found;
    },
  });
  return (
    <ChoicesContext.Provider value={told}>
      <BaseCheckboxGroup className="adv:flex adv:flex-col adv:gap-2" {...own(props)} defaultValue={undefined} value={value} onValueChange={(next, details) => { touched(); set(next, details); }} />
    </ChoicesContext.Provider>
  );
}

/** One of a set of choices. Use inside RadioGroup. */
export interface RadioProps extends ChoiceText, Locked<BaseRadio.Root.Props> {}
/** One choice of a RadioGroup. Give it a `value`. */
export const Radio = React.forwardRef<HTMLElement, RadioProps>(function Radio({ label, description, ...rest }, ref) {
  useTellChoice(rest.disabled ? undefined : { item: rest.value, value: itemKey(rest.value), label: label ?? rest["aria-label"] ?? itemKey(rest.value), description });
  return (
    <ChoiceLabel own={!!label}>
      <RadioMark ref={ref} {...own(rest)} />
      <ChoiceText label={label} description={description} />
    </ChoiceLabel>
  );
});
/** Exactly one choice of a few. Arrow keys move between options. */
export function RadioGroup(props: Locked<React.ComponentProps<typeof BaseRadioGroup>>) {
  const { value: given, defaultValue, onValueChange, name, disabled, readOnly, required } = props;
  const [told, choices] = useChoices();
  const { value, set, fill } = useOwnValue<unknown>(given, defaultValue ?? null, onValueChange);
  const { touched } = useFillable({
    type: "choice", name, label: props["aria-label"], required, off: disabled || readOnly, options: () => toOptions(choices()),
    read: () => (value === null ? null : itemKey(value)),
    write: (answer) => {
      const found = answer === null ? { item: null } : choiceFor(choices(), answer);
      if (found) fill(found.item);
      return !!found;
    },
  });
  return (
    <ChoicesContext.Provider value={told}>
      <BaseRadioGroup className="adv:flex adv:flex-col adv:gap-2" {...own(props)} defaultValue={undefined} value={value} onValueChange={(next, details) => { touched(); set(next, details); }} />
    </ChoicesContext.Provider>
  );
}

export interface SwitchProps extends Locked<BaseSwitch.Root.Props> {
  /** Text beside the switch. Leave it out only where something else shows it (the title of a ListItem), and give an `aria-label`. */
  label?: string;
  /** Keeps it from the AI that fills in forms (`onFill`): whether it is on is not sent, and only the person changes it. For a whole group: `hideFill` on the Fieldset. */
  hideFill?: boolean;
}
/** On/off toggle for settings that apply at once. On = black track, light-green knob in the public style, in both themes: on the dark
 *  theme's white ink the knob would be 1.2:1, so the track is fixed black and the ink border outlines it. */
export const Switch = React.forwardRef<HTMLElement, SwitchProps>(function Switch({ label, hideFill, ...rest }, ref) {
  const { touched, filled, ref: both } = useFillableSwitch(rest, label, undefined, ref, hideFill);
  return (
    <label className={cx(label ? choiceLabel : cx(choiceLine, touchTarget), ownWidth, "adv:items-center")}>
      <BaseSwitch.Root className={cx("adv:relative adv:flex adv:h-6 adv:w-10 adv:flex-none adv:cursor-pointer adv:rounded-pill adv:border adv:border-control-border adv:bg-field adv:p-[calc((22px-var(--adv-switch-knob-size))/2)]", motion,
        "adv:data-checked:border-switch-on-line adv:data-checked:bg-switch-on adv:data-checked:fc-selected adv:data-disabled:cursor-not-allowed adv:data-disabled:opacity-50", focusRing)} {...own(rest)} ref={both} onCheckedChange={(on, details) => { touched(); rest.onCheckedChange?.(on, details); }}>
        <BaseSwitch.Thumb className="adv:size-(--adv-switch-knob-size) adv:rounded-full adv:bg-ink-muted adv:fc-mark adv:move-knob adv:data-checked:translate-x-4 adv:data-checked:bg-switch-knob adv:data-checked:fc-mark-selected" />
      </BaseSwitch.Root>
      {label && <span className="adv:min-w-0 adv:wrap-anywhere">{label}{filled && <FilledMark />}</span>}
    </label>
  );
});
