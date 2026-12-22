import * as React from "react";
import { NumberField as BaseNumberField } from "@base-ui/react/number-field";
import { cx, type Locked, controlGroup, groupInput, controlHeight, focusRingInset, own } from "../recipes";
import { useStrings } from "../provider";
import { Icon } from "./Icon";

/** A stepper inside the control frame: full height, ruled off from the number. */
const stepButton = cx(focusRingInset, "adv:grid adv:h-full adv:w-10 adv:flex-none adv:cursor-pointer adv:place-items-center adv:border-control-border adv:bg-transparent adv:text-ink adv:hover:bg-surface-subtle adv:data-disabled:cursor-not-allowed adv:data-disabled:text-ink-muted adv:data-disabled:hover:bg-transparent");

/**
 * Numeric input with − and + steppers. The same frame as every text control (controlGroup), so focus, invalid,
 * disabled and the 16px touch text match Input. Put it inside Field.
 */
export function NumberField(props: Locked<BaseNumberField.Root.Props>) {
  const t = useStrings();
  return (
    <BaseNumberField.Root {...own(props)}>
      <BaseNumberField.Group className={cx(controlGroup, controlHeight.md)}>
        <BaseNumberField.Decrement className={cx(stepButton, "adv:border-r")} aria-label={t.decrease}><Icon name="remove" /></BaseNumberField.Decrement>
        <BaseNumberField.Input className={cx(groupInput, "adv:text-center adv:tabular-nums")} />
        <BaseNumberField.Increment className={cx(stepButton, "adv:border-l")} aria-label={t.increase}><Icon name="add" /></BaseNumberField.Increment>
      </BaseNumberField.Group>
    </BaseNumberField.Root>
  );
}
