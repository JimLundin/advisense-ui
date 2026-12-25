import * as React from "react";
import { Select as BaseSelect } from "@base-ui/react/select";
import { cx, controlHeight, positioner, optionLabel, listSeparator, listPopup, optionItem, optionIndicator, pickerTrigger } from "../../recipes";
import { own, locked, type Locked } from "../../lock";
import { SurfacePortal } from "../../surface";
import { Icon } from "./Icon";

/* ---------- Select ---------- */

/** Root. Pass `items` ({ value, label }[] or a value→label record) so the closed trigger shows the label, not the raw value. */
export const Select = BaseSelect.Root;
export interface SelectTriggerProps extends Locked<BaseSelect.Trigger.Props> {
  /** Text shown when nothing is selected. */
  placeholder?: string;
}
/** The closed select: a control box with the value and a chevron. */
export const SelectTrigger = React.forwardRef<HTMLButtonElement, SelectTriggerProps>(function SelectTrigger({ placeholder, ...rest }, ref) {
  return (
    <BaseSelect.Trigger ref={ref} className={cx(pickerTrigger, controlHeight.md)} {...own(rest)}>
      <BaseSelect.Value placeholder={placeholder} className="adv:truncate" />
      <BaseSelect.Icon className="adv:flex adv:text-ink"><Icon name="expand_more" /></BaseSelect.Icon>
    </BaseSelect.Trigger>
  );
});
/** The list of options. Opens over the trigger with the selected option aligned to it (as native selects do). */
export function SelectContent({ children, ...rest }: Locked<BaseSelect.Popup.Props>) {
  return (
    <SurfacePortal popup part={BaseSelect.Portal}>
      <BaseSelect.Positioner className={positioner} sideOffset={4}>
        <BaseSelect.Popup className={listPopup} {...own(rest)}>
          <BaseSelect.List>{children}</BaseSelect.List>
        </BaseSelect.Popup>
      </BaseSelect.Positioner>
    </SurfacePortal>
  );
}
/** One choice, with a check mark when it is chosen. Give it a `value`. */
export function SelectItem({ children, ...rest }: Locked<BaseSelect.Item.Props>) {
  return (
    <BaseSelect.Item className={optionItem} {...own(rest)}>
      <BaseSelect.ItemText>{children}</BaseSelect.ItemText>
      <BaseSelect.ItemIndicator className={optionIndicator}><Icon name="check" size={16} /></BaseSelect.ItemIndicator>
    </BaseSelect.Item>
  );
}
/** Related choices under a SelectLabel. */
export const SelectGroup = locked<BaseSelect.Group.Props>(BaseSelect.Group, "SelectGroup");
/** Small upper-case heading of a SelectGroup. */
export function SelectLabel(props: Locked<BaseSelect.GroupLabel.Props>) {
  return <BaseSelect.GroupLabel className={optionLabel} {...own(props)} />;
}
/** Line between groups of choices. */
export function SelectSeparator(props: Locked<BaseSelect.Separator.Props>) {
  return <BaseSelect.Separator className={listSeparator} {...own(props)} />;
}
