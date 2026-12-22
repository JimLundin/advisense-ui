import * as React from "react";
import { Menu as BaseMenu } from "@base-ui/react/menu";
import { ContextMenu as BaseContextMenu } from "@base-ui/react/context-menu";
import { Menubar as BaseMenubar } from "@base-ui/react/menubar";
import { cx, type Locked, popup, positioner, listItem, listLabel, listSeparator, listPadding, shortcut, focusRing, text, motion, own, locked, touchTarget } from "../recipes";
import { SurfacePortal } from "../surface";
import { useLinkRender } from "../provider";
import { Icon } from "./Icon";
import type { PlacementProps } from "./Popover";

/* Item styling is defined once (recipes.listItem) and shared by DropdownMenu, ContextMenu and Menubar. */

export interface MenuItemProps extends Locked<BaseMenu.Item.Props> {
  /** Material Symbols name before the label. */
  icon?: string;
  /** Keyboard shortcut shown on the right, e.g. "⌘K". */
  shortcut?: string;
  /** Destructive action: label in status-red-text. */
  destructive?: boolean;
}

function ItemInner({ icon, shortcut: sc, children }: { icon?: string; shortcut?: string; children?: React.ReactNode }) {
  return (
    <>
      {icon && <Icon name={icon} />}
      <span className="adv:flex-1">{children}</span>
      {sc && <span className={shortcut}>{sc}</span>}
    </>
  );
}

const indicatorSlot = "adv:flex adv:size-4 adv:items-center adv:justify-center";

/* ---------- Dropdown menu ---------- */

export const DropdownMenu = BaseMenu.Root;
/** Opens the menu. Pass `render={<Button …/>}`. */
export const DropdownMenuTrigger = locked<BaseMenu.Trigger.Props>(BaseMenu.Trigger, "DropdownMenuTrigger");

export interface DropdownMenuContentProps extends PlacementProps, Locked<BaseMenu.Popup.Props> {}
/** The menu list. Keyboard: arrows move, type-ahead jumps, Escape closes. */
export function DropdownMenuContent({ side = "bottom", align = "start", sideOffset = 6, ...rest }: DropdownMenuContentProps) {
  return (
    <SurfacePortal part={BaseMenu.Portal}>
      <BaseMenu.Positioner className={positioner} side={side} align={align} sideOffset={sideOffset}>
        <BaseMenu.Popup className={cx(popup, listPadding, "adv:min-w-48")} {...own(rest)} />
      </BaseMenu.Positioner>
    </SurfacePortal>
  );
}
export function DropdownMenuItem({ icon, shortcut: sc, destructive, children, ...rest }: MenuItemProps) {
  return (
    <BaseMenu.Item className={cx(listItem, destructive && "adv:text-status-red-text")} {...own(rest)}>
      <ItemInner icon={icon} shortcut={sc}>{children}</ItemInner>
    </BaseMenu.Item>
  );
}
/** A menu item that navigates. */
export function DropdownMenuLinkItem({ icon, children, ...rest }: Locked<BaseMenu.LinkItem.Props> & { icon?: string }) {
  const render = useLinkRender(rest.href);
  return <BaseMenu.LinkItem className={cx(listItem, "adv:no-underline")} render={render} {...own(rest)}><ItemInner icon={icon}>{children}</ItemInner></BaseMenu.LinkItem>;
}
export function DropdownMenuCheckboxItem({ children, ...rest }: Locked<BaseMenu.CheckboxItem.Props>) {
  return (
    <BaseMenu.CheckboxItem className={listItem} {...own(rest)}>
      <span className={indicatorSlot}><BaseMenu.CheckboxItemIndicator><Icon name="check" size={16} /></BaseMenu.CheckboxItemIndicator></span>
      <span className="adv:flex-1">{children}</span>
    </BaseMenu.CheckboxItem>
  );
}
export const DropdownMenuRadioGroup = locked<BaseMenu.RadioGroup.Props>(BaseMenu.RadioGroup, "DropdownMenuRadioGroup");
export function DropdownMenuRadioItem({ children, ...rest }: Locked<BaseMenu.RadioItem.Props>) {
  return (
    <BaseMenu.RadioItem className={listItem} {...own(rest)}>
      <span className={indicatorSlot}><BaseMenu.RadioItemIndicator><span className="adv:block adv:size-2 adv:rounded-full adv:bg-ink adv:fc-mark" /></BaseMenu.RadioItemIndicator></span>
      <span className="adv:flex-1">{children}</span>
    </BaseMenu.RadioItem>
  );
}
export interface DropdownMenuGroupProps extends Locked<BaseMenu.Group.Props> {
  /** Small upper-case heading for the group; it also names the group for screen readers. */
  label?: string;
}
/** Related items under an optional label. */
export function DropdownMenuGroup({ label, children, ...rest }: DropdownMenuGroupProps) {
  return (
    <BaseMenu.Group {...own(rest)}>
      {label && <BaseMenu.GroupLabel className={listLabel}>{label}</BaseMenu.GroupLabel>}
      {children}
    </BaseMenu.Group>
  );
}
export function DropdownMenuSeparator(props: Locked<BaseMenu.Separator.Props>) {
  return <BaseMenu.Separator className={listSeparator} {...own(props)} />;
}
export const DropdownMenuSub = BaseMenu.SubmenuRoot;
export function DropdownMenuSubTrigger({ icon, children, ...rest }: Locked<BaseMenu.SubmenuTrigger.Props> & { icon?: string }) {
  return (
    <BaseMenu.SubmenuTrigger className={cx(listItem, "adv:data-popup-open:bg-surface-subtle")} {...own(rest)}>
      <ItemInner icon={icon}>{children}</ItemInner>
      <Icon name="chevron_right" size={16} />
    </BaseMenu.SubmenuTrigger>
  );
}
/** Submenu list; opens to the side of its trigger. */
export function DropdownMenuSubContent(props: Locked<BaseMenu.Popup.Props>) {
  return <DropdownMenuContent side="right" align="start" sideOffset={0} {...own(props)} />;
}

/* ---------- Context menu (right-click / long-press) ---------- */
/* Base UI's context menu is a Menu opened at the pointer, so it reuses the dropdown's content and item parts. */

export const ContextMenu = BaseContextMenu.Root;
/** The area that opens the menu on right-click or long-press. */
export const ContextMenuTrigger = locked<BaseContextMenu.Trigger.Props>(BaseContextMenu.Trigger, "ContextMenuTrigger");
export function ContextMenuContent(props: Locked<BaseContextMenu.Popup.Props>) {
  return (
    <SurfacePortal part={BaseContextMenu.Portal}>
      <BaseContextMenu.Positioner className={positioner}>
        <BaseContextMenu.Popup className={cx(popup, listPadding, "adv:min-w-48")} {...own(props)} />
      </BaseContextMenu.Positioner>
    </SurfacePortal>
  );
}

/* ---------- Menubar (application menus: File, Edit, View…) ---------- */

/** Horizontal bar of menus for document-style applications. Each menu is a DropdownMenu with a MenubarTrigger. */
export function Menubar(props: Locked<React.ComponentProps<typeof BaseMenubar>>) {
  return <BaseMenubar className="adv:flex adv:h-(--adv-control-md) adv:pointer-coarse:h-(--adv-control-lg) adv:items-center adv:gap-1 adv:border adv:border-hairline adv:bg-surface adv:px-1" {...own(props)} />;
}
export const MenubarTrigger = React.forwardRef<HTMLButtonElement, Locked<BaseMenu.Trigger.Props>>(function MenubarTrigger(props, ref) {
  return <BaseMenu.Trigger ref={ref} className={cx(text.action, focusRing, motion, touchTarget, "adv:h-(--adv-control-sm) adv:cursor-default adv:px-3 adv:text-ink adv:hover:bg-surface-subtle adv:data-popup-open:bg-surface-subtle")} {...own(props)} />;
});
