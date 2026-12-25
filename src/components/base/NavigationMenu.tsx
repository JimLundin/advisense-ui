import * as React from "react";
import { NavigationMenu as BaseNavigationMenu } from "@base-ui/react/navigation-menu";
import { cx, focusRing, motion, text, positioner, overlaySurface, popMotion } from "../../recipes";
import { own, locked, type Locked } from "../../lock";
import { SurfacePortal } from "../../surface";
import { useLinkRender } from "../../provider";
import { Icon } from "./Icon";

/* ---------- Navigation menu (site sections with drop-down panels) ---------- */

/** Root of a website navigation whose items open panels of links. Holds a NavigationMenuList. */
export const NavigationMenu = (props: Locked<BaseNavigationMenu.Root.Props>) => (
  <BaseNavigationMenu.Root className="adv:text-ink" {...own(props)} />
);
/** One entry: a trigger with its content, or a NavigationMenuPlainLink. */
export const NavigationMenuItem = locked<BaseNavigationMenu.Item.Props>(BaseNavigationMenu.Item, "NavigationMenuItem");

const navTrigger = cx(text.action, focusRing, motion,
  "adv:flex adv:rounded-(--adv-shape-item) adv:h-(--adv-control-md) adv:cursor-pointer adv:items-center adv:gap-1 adv:px-3 adv:text-ink adv:no-underline adv:hover:bg-surface-subtle adv:data-popup-open:bg-surface-subtle");

/** Top-level row of the menu. Contains NavigationMenuItem elements. */
export function NavigationMenuList({ children, ...rest }: Locked<BaseNavigationMenu.List.Props>) {
  return (
    <>
      <BaseNavigationMenu.List className="adv:relative adv:m-0 adv:flex adv:list-none adv:gap-1 adv:p-0" {...own(rest)}>{children}</BaseNavigationMenu.List>
      <SurfacePortal popup part={BaseNavigationMenu.Portal}>
        <BaseNavigationMenu.Positioner sideOffset={8} collisionPadding={16}
          className={cx(positioner, "adv:h-(--positioner-height) adv:w-(--positioner-width) adv:max-h-(--available-height) adv:max-w-(--available-width) adv:transition-[top,left,right,bottom] adv:duration-(--adv-duration-base) adv:ease-out adv:data-instant:transition-none adv:motion-reduce:transition-none")}>
          <BaseNavigationMenu.Popup className={cx(overlaySurface, "adv:relative adv:h-(--popup-height) adv:max-h-(--available-height) adv:w-(--popup-width) adv:origin-(--transform-origin) adv:border adv:border-edge adv:rounded-(--adv-shape-surface) adv:transition-[opacity,scale,width,height] adv:duration-(--adv-duration-base) adv:ease-out adv:data-starting-style:scale-97 adv:data-starting-style:opacity-0 adv:data-ending-style:scale-97 adv:data-ending-style:opacity-0 adv:motion-reduce:transition-none")}>
            <BaseNavigationMenu.Viewport className="adv:relative adv:size-full adv:max-h-[calc(var(--available-height)-2px)] adv:overflow-x-hidden adv:overflow-y-auto adv:overscroll-contain" />
          </BaseNavigationMenu.Popup>
        </BaseNavigationMenu.Positioner>
      </SurfacePortal>
    </>
  );
}

/** A section with a drop-down panel. */
export function NavigationMenuTrigger({ children, ...rest }: Locked<BaseNavigationMenu.Trigger.Props>) {
  return (
    <BaseNavigationMenu.Trigger className={navTrigger} {...own(rest)}>
      {children}
      <BaseNavigationMenu.Icon className="adv:flex adv:transition-transform adv:duration-(--adv-duration-fast) adv:data-popup-open:rotate-180 adv:motion-reduce:transition-none">
        <Icon name="expand_more" size={16} />
      </BaseNavigationMenu.Icon>
    </BaseNavigationMenu.Trigger>
  );
}

/** The panel of a section: a grid of NavigationMenuLink cards. */
export function NavigationMenuContent({ children, ...rest }: Locked<BaseNavigationMenu.Content.Props>) {
  return (
    <BaseNavigationMenu.Content className={cx("adv:w-max adv:max-w-130 adv:p-2", popMotion)} {...own(rest)}>
      <ul className="adv:m-0 adv:grid adv:list-none adv:grid-cols-2 adv:gap-1 adv:p-0 adv:max-medium:grid-cols-1">{children}</ul>
    </BaseNavigationMenu.Content>
  );
}

export interface NavigationMenuLinkProps extends Locked<BaseNavigationMenu.Link.Props> {
  /** Name of the page. */
  title: string;
  /** One line about the page. */
  description?: string;
}

/** A link card inside a panel: title plus one line of description. Choosing it closes the panel. */
export function NavigationMenuLink({ title, description, ...rest }: NavigationMenuLinkProps) {
  const render = useLinkRender(rest.href);
  return (
    <li>
      <BaseNavigationMenu.Link closeOnClick className={cx(focusRing, motion, "adv:block adv:rounded-(--adv-shape-item) adv:p-3 adv:text-ink adv:no-underline adv:hover:bg-surface-subtle")} render={render} {...own(rest)}>
        <span className="adv:block adv:type-body-ui adv:font-medium">{title}</span>
        {description && <span className={cx(text.muted, "adv:mt-1 adv:block adv:type-body-sm")}>{description}</span>}
      </BaseNavigationMenu.Link>
    </li>
  );
}

/** A top-level link without a panel. */
export function NavigationMenuPlainLink(props: Locked<BaseNavigationMenu.Link.Props>) {
  const render = useLinkRender(props.href);
  return <BaseNavigationMenu.Link className={navTrigger} render={render} {...own(props)} />;
}
