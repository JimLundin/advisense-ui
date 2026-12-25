import * as React from "react";
import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { CheckboxGroup as BaseCheckboxGroup } from "@base-ui/react/checkbox-group";
import { Radio as BaseRadio } from "@base-ui/react/radio";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import { Switch as BaseSwitch } from "@base-ui/react/switch";
import { Field as BaseField } from "@base-ui/react/field";
import { cx, focusRing, motion, text, choiceBox, choiceLabel, choiceLine, touchTarget, ownWidth } from "../../recipes";
import { own, type Locked } from "../../lock";
import { InFieldContext } from "../../contexts";
import { Icon } from "./Icon";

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
function ChoiceText({ label, description }: ChoiceText) {
  if (!label) return null;
  return (
    <span className="adv:min-w-0">
      {label}
      {description && <span className={cx("adv:block", text.help)}>{description}</span>}
    </span>
  );
}

export interface CheckboxProps extends ChoiceText, Locked<BaseCheckbox.Root.Props> {}
/** Square checkbox, black when checked; supports the indeterminate state. */
export const Checkbox = React.forwardRef<HTMLElement, CheckboxProps>(function Checkbox({ label, description, ...rest }, ref) {
  return (
    <ChoiceLabel own={!!label}>
      <BaseCheckbox.Root ref={ref} className={choiceBox} {...own(rest)}>
        <BaseCheckbox.Indicator className="adv:flex">
          {rest.indeterminate ? <Icon name="remove" size={16} /> : <Icon name="check" size={16} />}
        </BaseCheckbox.Indicator>
      </BaseCheckbox.Root>
      <ChoiceText label={label} description={description} />
    </ChoiceLabel>
  );
});
/** Holds several checkboxes that share one array value (pass `value` on each Checkbox). */
export function CheckboxGroup(props: Locked<React.ComponentProps<typeof BaseCheckboxGroup>>) {
  return <BaseCheckboxGroup className="adv:flex adv:flex-col adv:gap-2" {...own(props)} />;
}

/** One of a set of choices. Use inside RadioGroup. */
export interface RadioProps extends ChoiceText, Locked<BaseRadio.Root.Props> {}
/** One choice of a RadioGroup. Give it a `value`. */
export const Radio = React.forwardRef<HTMLElement, RadioProps>(function Radio({ label, description, ...rest }, ref) {
  return (
    <ChoiceLabel own={!!label}>
      <BaseRadio.Root ref={ref} className={cx(choiceBox, "adv:rounded-full")} {...own(rest)}>
        <BaseRadio.Indicator className="adv:block adv:size-2 adv:rounded-full adv:bg-surface adv:data-unchecked:hidden" />
      </BaseRadio.Root>
      <ChoiceText label={label} description={description} />
    </ChoiceLabel>
  );
});
/** Exactly one choice of a few. Arrow keys move between options. */
export function RadioGroup(props: Locked<React.ComponentProps<typeof BaseRadioGroup>>) {
  return <BaseRadioGroup className="adv:flex adv:flex-col adv:gap-2" {...own(props)} />;
}

export interface SwitchProps extends Locked<BaseSwitch.Root.Props> {
  /** Text beside the switch. Leave it out only where something else shows it (the title of a ListItem), and give an `aria-label`. */
  label?: string;
}
/** On/off toggle for settings that apply at once. On = black track, light-green knob in the public style, in both themes: on the dark
 *  theme's white ink the knob would be 1.2:1, so the track is fixed black and the ink border outlines it. */
export const Switch = React.forwardRef<HTMLElement, SwitchProps>(function Switch({ label, ...rest }, ref) {
  return (
    <label className={cx(label ? choiceLabel : cx(choiceLine, touchTarget), ownWidth, "adv:items-center")}>
      <BaseSwitch.Root ref={ref} className={cx("adv:relative adv:flex adv:h-6 adv:w-10 adv:flex-none adv:cursor-pointer adv:rounded-pill adv:border adv:border-control-border adv:bg-field adv:p-[calc((22px-var(--adv-switch-knob-size))/2)]", motion,
        "adv:data-checked:border-switch-on-line adv:data-checked:bg-switch-on adv:data-checked:fc-selected adv:data-disabled:cursor-not-allowed adv:data-disabled:opacity-50", focusRing)} {...own(rest)}>
        <BaseSwitch.Thumb className="adv:size-(--adv-switch-knob-size) adv:rounded-full adv:bg-ink-muted adv:fc-mark adv:transition-transform adv:duration-(--adv-duration-fast) adv:data-checked:translate-x-4 adv:data-checked:bg-switch-knob adv:data-checked:fc-mark-selected adv:motion-reduce:transition-none" />
      </BaseSwitch.Root>
      {label && <span className="adv:min-w-0 adv:wrap-anywhere">{label}</span>}
    </label>
  );
});
