/** The marks one presses to choose. Not exported: Checkbox and Radio put words beside them, a Question makes rows of them. */
import * as React from "react";
import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { Radio as BaseRadio } from "@base-ui/react/radio";
import { cx, choiceBox } from "../../recipes";
import { own, type Locked } from "../../lock";
import { useStrings } from "../../provider";
import { Icon } from "./Icon";

/** After a label: this was filled in from what the person said. It goes when they change it. */
export function FilledMark() {
  const { fill: t } = useStrings();
  return <span title={t.mark} data-adv-filled="" className="adv:relative adv:ml-1.5 adv:inline-flex adv:h-0 adv:items-center adv:align-middle adv:move-in"><Icon name="auto_awesome" size={16} /><span className="adv:sr-only"> ({t.mark})</span></span>;
}

export const CheckMark = React.forwardRef<HTMLElement, Locked<BaseCheckbox.Root.Props>>(function CheckMark(props, ref) {
  return (
    <BaseCheckbox.Root ref={ref} className={choiceBox} {...own(props)}>
      <BaseCheckbox.Indicator className="adv:flex">
        {props.indeterminate ? <Icon name="remove" size={16} /> : <Icon name="check" size={16} />}
      </BaseCheckbox.Indicator>
    </BaseCheckbox.Root>
  );
});
export const RadioMark = React.forwardRef<HTMLElement, Locked<BaseRadio.Root.Props>>(function RadioMark(props, ref) {
  return (
    <BaseRadio.Root ref={ref} className={cx(choiceBox, "adv:rounded-full")} {...own(props)}>
      <BaseRadio.Indicator className="adv:block adv:size-2 adv:rounded-full adv:bg-surface adv:data-unchecked:hidden" />
    </BaseRadio.Root>
  );
});
