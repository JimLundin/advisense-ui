import * as React from "react";
import { Toggle as BaseToggle } from "@base-ui/react/toggle";
import { ToggleGroup as BaseToggleGroup } from "@base-ui/react/toggle-group";
import {
  cx, type Locked, focusRing, motion, text, pill, disabled, segmentedTrack, segmentedItem, segmentedOn, own } from "../recipes";
import { Icon } from "./Icon";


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
