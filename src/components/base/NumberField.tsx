import * as React from "react";
import { NumberField as BaseNumberField } from "@base-ui/react/number-field";
import { cx, controlGroup, groupInput, controlHeight, focusRingInset } from "../../recipes";
import { own, type Locked } from "../../lock";
import { useStrings } from "../../provider";
import { inputAfter, numberFrom, typeInto, useFillable } from "../../filling";
import { Icon } from "./Icon";

/** A stepper inside the control frame: full height, ruled off from the number. */
const stepButton = cx(focusRingInset, "adv:grid adv:h-full adv:w-10 adv:pointer-coarse:w-12 adv:flex-none adv:cursor-pointer adv:place-items-center adv:border-control-border adv:bg-transparent adv:text-ink adv:hover:bg-surface-subtle adv:data-disabled:cursor-not-allowed adv:data-disabled:text-ink-muted adv:data-disabled:hover:bg-transparent");

/** Enter takes the number as leaving the box does (rounded into min and max), so what a form submits is what it shows. */
function commitOnEnter(event: React.KeyboardEvent<HTMLInputElement>) {
  if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
  const input = event.currentTarget;
  input.blur();
  input.focus();
}

/**
 * Numeric input with − and + steppers. The same frame as every text control (controlGroup), so focus, invalid,
 * disabled and the 16px touch text match Input. Put it inside Field. Numbers are read and written in the provider's
 * `locale`, as dates are; `locale` on the field itself overrides it.
 */
export function NumberField(props: Locked<BaseNumberField.Root.Props>) {
  const t = useStrings();
  const { name, min, max, disabled, readOnly, required, onValueChange } = props;
  const group = React.useRef<HTMLDivElement>(null);
  /* Base UI keeps the number in an input of its own, beside the one that shows it as a person writes it. */
  const number = () => inputAfter(group.current?.parentElement, "number");
  const { touched } = useFillable({
    type: "number", name, min, max, required, off: disabled || readOnly,
    read: () => { const value = number()?.value; return value ? Number(value) : null; },
    write: (answer) => {
      const input = number(), n = answer === null ? "" : numberFrom(answer, min, max);
      if (!input || n === undefined) return false;
      typeInto(input, String(n));
      return true;
    },
  });
  return (
    <BaseNumberField.Root locale={t.locale} {...own(props)} onValueChange={(value, details) => { touched(); onValueChange?.(value, details); }}>
      <BaseNumberField.Group ref={group} className={cx(controlGroup, controlHeight.md)}>
        <BaseNumberField.Decrement className={cx(stepButton, "adv:border-r")} aria-label={t.decrease}><Icon name="remove" /></BaseNumberField.Decrement>
        <BaseNumberField.Input className={cx(groupInput, "adv:text-center adv:tabular-nums")} onKeyDown={commitOnEnter} />
        <BaseNumberField.Increment className={cx(stepButton, "adv:border-l")} aria-label={t.increase}><Icon name="add" /></BaseNumberField.Increment>
      </BaseNumberField.Group>
    </BaseNumberField.Root>
  );
}
