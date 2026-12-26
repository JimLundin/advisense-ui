import * as React from "react";
import { Toggle as BaseToggle } from "@base-ui/react/toggle";
import { ToggleGroup as BaseToggleGroup } from "@base-ui/react/toggle-group";
import { cx, focusRing, motion, text, pill, tagText, ownWidth, disabled, touchTarget, segmentedScroll, scrollFade, segmentedTrack, segmentedMark, segmentedItem, segmentedOn } from "../../recipes";
import { own, type Locked } from "../../lock";
import { useMergedRef, useControlled } from "../../hooks";
import { ChoicesContext, choiceFor, choicesFor, filledIn, toOptions, useChoices, useFillable, useTellChoice } from "../../filling";
import { useChosenInView, useSlidingMark } from "../../motion";
import { useScrollEdges } from "../../measure";
import { Icon } from "./Icon";

const none: readonly never[] = [];

/* ---------- Toggle, toggle group ---------- */

export interface ToggleProps extends Locked<BaseToggle.Props> {
  /** Material Symbols name. With no children, the toggle is icon-only and needs aria-label. */
  icon?: string;
}
/** A pill that stays pressed: filter chips, "Show archived". Pressed = black. */
export const Toggle = React.forwardRef<HTMLButtonElement, ToggleProps>(function Toggle({ icon, children, ...rest }, ref) {
  return (
    <BaseToggle ref={ref} data-adv-small="" className={cx(pill, ownWidth, text.fieldLabel, focusRing, motion, touchTarget, "adv:min-h-6.5 adv:max-w-full adv:cursor-pointer adv:gap-1 adv:border adv:border-control-border adv:px-3 adv:hover:border-ink",
      "adv:data-pressed:border-chosen adv:data-pressed:bg-chosen adv:data-pressed:text-chosen-ink adv:data-pressed:fc-selected", disabled)} {...own(rest)}>
      {icon && <Icon name={icon} size={16} />}
      <span className={tagText}>{children}</span>
    </BaseToggle>
  );
});
/**
 * Segmented control: one (or with `multiple`, several) of a few options. Items are ToggleGroupItem. A group of one
 * choice keeps a choice: pressing the selected option again leaves it selected, as a radio group would.
 */
export function ToggleGroup({ value: valueProp, defaultValue, onValueChange, ref: appRef, ...rest }: Locked<React.ComponentProps<typeof BaseToggleGroup>>) {
  const [value, setValue] = useControlled(valueProp, defaultValue ?? none);
  const [told, choices] = useChoices();
  const { touched } = useFillable({
    type: rest.multiple ? "choices" : "choice", label: rest["aria-label"], off: rest.disabled,
    options: () => toOptions(choices()),
    read: () => (rest.multiple ? [...value] : value[0] ?? null),
    write: (answer) => {
      const found = answer === null ? [] : rest.multiple ? choicesFor(choices(), answer) : [choiceFor(choices(), answer)];
      if (!found || found.some((c) => !c)) return false;
      const next = found.map((c) => c!.value);
      setValue(next);
      onValueChange?.(next, filledIn() as never);
      return true;
    },
  });
  const mark = useMergedRef<HTMLDivElement>(useSlidingMark<HTMLDivElement>(segmentedMark), appRef);
  const [scrolls, edges] = useScrollEdges<HTMLDivElement>();
  const scroller = useMergedRef<HTMLDivElement>(scrolls, useChosenInView<HTMLDivElement>());
  return (
    <div ref={scroller} data-adv-segmented className={cx(segmentedScroll, scrollFade[edges])}><ChoicesContext.Provider value={told}><BaseToggleGroup className={segmentedTrack} {...own(rest)} ref={mark} value={value}
      onValueChange={(next, details) => {
        if (!rest.multiple && next.length === 0) return;
        touched();
        setValue(next);
        onValueChange?.(next, details);
      }} /></ChoicesContext.Provider></div>
  );
}
/** One button of a ToggleGroup. Give it a `value`. */
export const ToggleGroupItem = React.forwardRef<HTMLButtonElement, ToggleProps>(function ToggleGroupItem({ icon, children, ...rest }, ref) {
  const label = typeof children === "string" ? children : rest["aria-label"] ?? rest.value;
  useTellChoice(rest.value !== undefined && !rest.disabled ? { item: rest.value, value: rest.value, label: label! } : undefined);
  return (
    <BaseToggle ref={ref} className={cx(segmentedItem, segmentedOn, "adv:gap-1.5")} {...own(rest)}>
      {icon && <Icon name={icon} size={16} />}
      {children}
    </BaseToggle>
  );
});
