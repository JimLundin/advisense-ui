import * as React from "react";
import { Menu as BaseMenu } from "@base-ui/react/menu";
import { ContextMenu as BaseContextMenu } from "@base-ui/react/context-menu";
import { Menubar as BaseMenubar } from "@base-ui/react/menubar";
import { cx, popup, popupFits, positioner, listItem, listLabel, listSeparator, listPadding, shortcut, focusRing, text, motion, touchTarget } from "../../recipes";
import { own, locked, type Locked } from "../../lock";
import { SurfacePortal } from "../../surface";
import { useLinkRender } from "../../provider";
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
      <span className="adv:min-w-0 adv:flex-1">{children}</span>
      {sc && <span className={shortcut}>{sc}</span>}
    </>
  );
}

/** The list of a menu. */
const menuPopup = cx(popup, popupFits, listPadding, "adv:min-w-48");
/** As wide as an item's icon, so that the labels of a menu line up. */
const indicatorSlot = "adv:flex adv:size-5 adv:items-center adv:justify-center";

/* ---------- Dropdown menu ---------- */

/** Root: holds a DropdownMenuTrigger and a DropdownMenuContent. */
export const DropdownMenu = BaseMenu.Root;
/** Opens the menu. Pass `render={<Button …/>}`. */
export const DropdownMenuTrigger = locked<BaseMenu.Trigger.Props>(BaseMenu.Trigger, "DropdownMenuTrigger");

export interface DropdownMenuContentProps extends PlacementProps, Locked<BaseMenu.Popup.Props> {}
/** The menu list. Keyboard: arrows move, type-ahead jumps, Escape closes. */
export function DropdownMenuContent({ side = "bottom", align = "start", sideOffset = 6, ...rest }: DropdownMenuContentProps) {
  return (
    <SurfacePortal popup part={BaseMenu.Portal}>
      <BaseMenu.Positioner className={positioner} side={side} align={align} sideOffset={sideOffset}>
        <BaseMenu.Popup className={menuPopup} {...own(rest)} />
      </BaseMenu.Positioner>
    </SurfacePortal>
  );
}
/** One action. `onClick` runs it and the menu closes. */
export function DropdownMenuItem({ icon, shortcut: sc, destructive, children, ...rest }: MenuItemProps) {
  return (
    <BaseMenu.Item className={cx(listItem, destructive && "adv:text-status-red-text")} {...own(rest)}>
      <ItemInner icon={icon} shortcut={sc}>{children}</ItemInner>
    </BaseMenu.Item>
  );
}
/** A menu item that navigates. With `aria-current` it has a check mark: the place one is at now. */
export function DropdownMenuLinkItem({ icon, children, ...rest }: Locked<BaseMenu.LinkItem.Props> & Pick<MenuItemProps, "icon">) {
  const render = useLinkRender(rest.href);
  return <BaseMenu.LinkItem className={cx(listItem, "adv:no-underline")} render={render} {...own(rest)}><ItemInner icon={icon}>{children}</ItemInner>{rest["aria-current"] && <Icon name="check" size={16} />}</BaseMenu.LinkItem>;
}
/** An option that is on or off, with a check mark. The menu stays open. */
export function DropdownMenuCheckboxItem({ children, ...rest }: Locked<BaseMenu.CheckboxItem.Props>) {
  return (
    <BaseMenu.CheckboxItem className={listItem} {...own(rest)}>
      <span className={indicatorSlot}><BaseMenu.CheckboxItemIndicator><Icon name="check" size={16} /></BaseMenu.CheckboxItemIndicator></span>
      <span className="adv:min-w-0 adv:flex-1">{children}</span>
    </BaseMenu.CheckboxItem>
  );
}
/** Options of which one is chosen, by `value` and `onValueChange`. */
export const DropdownMenuRadioGroup = locked<BaseMenu.RadioGroup.Props>(BaseMenu.RadioGroup, "DropdownMenuRadioGroup");
/** One option of a DropdownMenuRadioGroup. */
export function DropdownMenuRadioItem({ children, ...rest }: Locked<BaseMenu.RadioItem.Props>) {
  return (
    <BaseMenu.RadioItem className={listItem} {...own(rest)}>
      <span className={indicatorSlot}><BaseMenu.RadioItemIndicator><span className="adv:block adv:size-2 adv:rounded-full adv:bg-ink adv:fc-mark" /></BaseMenu.RadioItemIndicator></span>
      <span className="adv:min-w-0 adv:flex-1">{children}</span>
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
/** Line between groups of items. */
export function DropdownMenuSeparator(props: Locked<BaseMenu.Separator.Props>) {
  return <BaseMenu.Separator className={listSeparator} {...own(props)} />;
}
/** Root of a submenu: holds a DropdownMenuSubTrigger and a DropdownMenuSubContent. */
export const DropdownMenuSub = BaseMenu.SubmenuRoot;
/** The item that opens the submenu, with an arrow at its end. */
export function DropdownMenuSubTrigger({ icon, children, ...rest }: Locked<BaseMenu.SubmenuTrigger.Props> & Pick<MenuItemProps, "icon">) {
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

/** Root: holds a ContextMenuTrigger and a ContextMenuContent. */
export const ContextMenu = BaseContextMenu.Root;
/** The area that opens the menu on right-click or long-press. */
export const ContextMenuTrigger = locked<BaseContextMenu.Trigger.Props>(BaseContextMenu.Trigger, "ContextMenuTrigger");
/** The menu, opened at the pointer. It takes the same items as a DropdownMenu. */
export function ContextMenuContent(props: Locked<BaseContextMenu.Popup.Props>) {
  return (
    <SurfacePortal popup part={BaseContextMenu.Portal}>
      <BaseContextMenu.Positioner className={positioner}>
        <BaseContextMenu.Popup className={menuPopup} {...own(props)} />
      </BaseContextMenu.Positioner>
    </SurfacePortal>
  );
}

/* ---------- Menubar (application menus: File, Edit, View…) ---------- */

/** The key last pressed in a menubar or its open menu; "" when the pointer was used after it. */
const MenubarKeyContext = React.createContext<{ current: string }>({ current: "" });

/** Horizontal bar of menus for document-style applications. Each menu is a DropdownMenu with a MenubarTrigger. */
export function Menubar({ onKeyDownCapture, onPointerDownCapture, ...props }: Locked<React.ComponentProps<typeof BaseMenubar>>) {
  const lastKey = React.useRef("");
  return <MenubarKeyContext.Provider value={lastKey}><BaseMenubar className="adv:flex adv:h-(--adv-control-md) adv:pointer-coarse:h-(--adv-control-lg) adv:items-center adv:gap-1 adv:border adv:border-edge adv:rounded-(--adv-shape-control) adv:bg-panel adv:px-1" {...own(props)}
    onKeyDownCapture={(event) => { lastKey.current = event.key; onKeyDownCapture?.(event); }}
    onPointerDownCapture={(event) => { lastKey.current = ""; onPointerDownCapture?.(event); }} /></MenubarKeyContext.Provider>;
}
/**
 * One menu's button. With a menu open, the arrow keys move to the next button and its menu opens when it takes the
 * focus. Base UI waits for a *visible* focus there, and Safari doesn't count one that began with the mouse: the old
 * menu then stayed open under the new button. In that case the button opens its menu itself.
 */
export const MenubarTrigger = React.forwardRef<HTMLButtonElement, Locked<BaseMenu.Trigger.Props>>(function MenubarTrigger({ onFocus, ...props }, ref) {
  const lastKey = React.useContext(MenubarKeyContext);
  const follow = (event: React.FocusEvent<HTMLButtonElement>) => {
    const fromMenu = (event.relatedTarget)?.closest?.("[role=menu]");
    if (!/^Arrow(Left|Right)$/.test(lastKey.current) || !fromMenu || event.currentTarget.matches(":focus-visible")) return;
    const bar = event.currentTarget.closest("[role=menubar]");
    /* After this event: the old menu is closed by then, and the bar keeps count of its open menus in the right order. Going
       back, the focus first passes the button of the old menu, so what counts is the button it ends on. */
    setTimeout(() => {
      const button = document.activeElement as HTMLElement | null;
      if (!bar?.contains(button) || button?.getAttribute("aria-expanded") !== "false") return;
      /* A button once pressed by mouse takes the next click for the end of that press, until it hears a key. */
      button.dispatchEvent(new KeyboardEvent("keydown", { key: "Shift", bubbles: true }));
      button.click();
    });
  };
  return <BaseMenu.Trigger ref={ref} className={cx(text.action, focusRing, motion, touchTarget, "adv:h-(--adv-control-sm) adv:cursor-default adv:px-3 adv:text-ink adv:hover:bg-surface-subtle adv:data-popup-open:bg-surface-subtle")} {...own(props)} onFocus={(event) => { onFocus?.(event); follow(event); }} />;
});
