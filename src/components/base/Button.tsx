import * as React from "react";
import { cx, focusRing, actionShape, disabled, controlSquare, touchTarget, text, ownWidth, plainEdge, quiet, selected, type ButtonSize } from "../../recipes";
import { own, type Locked, type PartProps } from "../../lock";
import { JoinedContext, PagesContext } from "../../contexts";
import { Pressable, useLink, useStrings, type PressableProps } from "../../provider";
import { Icon } from "./Icon";
import { Spinner } from "./Feedback";

export type ButtonVariant = "primary" | "secondary" | "accent" | "ghost";

const variants: Record<ButtonVariant, string> = {
  primary: "adv:border-main-action adv:bg-main-action adv:text-main-action-ink adv:hover:border-main-action-hover adv:hover:bg-main-action-hover adv:hover:text-main-action-hover-ink",
  secondary: "adv:border-action-border adv:bg-action adv:text-ink adv:hover:bg-action-hover adv:hover:text-action-hover-ink",
  accent: "adv:border-accent adv:bg-accent adv:text-accent-ink adv:hover:border-accent-hover adv:hover:bg-accent-hover",
  ghost: "adv:border-transparent adv:bg-transparent adv:text-ink adv:hover:bg-surface-subtle",
};
export type { ButtonSize };
/* A least height, not a fixed one: a label longer than its place goes on a second line instead of losing its ends. */
const height: Record<ButtonSize, string> = {
  sm: "adv:min-h-(--adv-control-sm) adv:pointer-coarse:min-h-(--adv-control-lg)",
  md: "adv:min-h-(--adv-control-md) adv:pointer-coarse:min-h-(--adv-control-lg)",
  lg: "adv:min-h-(--adv-control-lg)",
  xl: "adv:min-h-(--adv-fab-size)",
};
/** Never narrower than the label, unless the place is: then the label wraps. */
const wraps = "adv:min-w-fit adv:py-1 adv:text-balance adv:wrap-anywhere";
const square: Record<ButtonSize, string> = { ...controlSquare, xl: "adv:size-(--adv-fab-size)" };
const padding: Record<ButtonSize, string> = { sm: "adv:px-3.5 adv:gap-1.5", md: "adv:px-5 adv:gap-2", lg: "adv:px-7 adv:gap-2", xl: "adv:px-6 adv:gap-2" };

/** A place can ask its buttons to fill it (ActionBar), and one that draws them smaller lets a finger press past their edge (InputGroupAddon). A button that is only a sign keeps its shape. */
const fills = "adv:grow-(--adv-button-grow,0) adv:basis-(--adv-button-basis,auto)";
const placed = "adv:pointer-coarse:after:absolute adv:pointer-coarse:after:-inset-(--adv-press-out,0px) adv:pointer-coarse:after:content-['']";

export interface ButtonOwnProps {
  /** primary: the one main action (black pill). secondary: outline pill. accent: light-green, for dark or photo grounds. ghost: low emphasis. */
  variant?: ButtonVariant;
  /** Height: sm 32, md 40 (default), lg 48 (the control heights), xl 56 for the floating primary action. */
  size?: ButtonSize;
  /** Material Symbols name before the label. With no children, the button is icon-only and needs aria-label. */
  icon?: string;
  /** Material Symbols name after the label, e.g. "arrow_forward". */
  iconAfter?: string;
  /** Work in progress after a press: a spinner takes the icon's place and presses are ignored. Keep the label. */
  loading?: boolean;
}

/**
 * JoinedContext is set by ButtonGroup. Buttons in a group join into one pill: square inner corners, shared borders; when the group is
 * wider than its slot the buttons share the width and their labels go on a second line. The Button styles
 * itself from this ("last" means no button after it, "first" is begins in base.css: an open popover leaves focus guards beside its trigger); the group never reaches into its children.
 */
const joined = "adv:h-auto adv:not-begins:-ml-px adv:not-begins:rounded-l-none adv:has-[~:is(a,button)]:rounded-r-none adv:hover:z-(--adv-layer-raised) adv:focus-visible:z-(--adv-layer-focus)";

/** With words, a joined button gives way until the longest of them fits. One with an icon alone keeps its size. */
const joinedWords = "adv:min-w-min adv:shrink adv:py-1 adv:text-balance adv:@max-narrow/slot:px-2.5";

/** In the row of a Pagination (PagesContext): room for a figure or two, never narrower than it is high, and an end that is reached is faint but keeps the focus. */
const page = "adv:min-w-(--adv-control-sm) adv:pointer-coarse:min-w-(--adv-control-lg) adv:px-1 adv:whitespace-nowrap";
const pageOff = "adv:aria-disabled:cursor-not-allowed adv:aria-disabled:bg-transparent adv:aria-disabled:text-hairline";

export interface ButtonProps extends ButtonOwnProps, Locked<React.ButtonHTMLAttributes<HTMLButtonElement>> { href?: undefined }
/** Pass href to render the button as a link. */
export interface ButtonLinkProps extends ButtonOwnProps, Locked<React.AnchorHTMLAttributes<HTMLAnchorElement>> {
  /** Makes it a link that looks like a button. */
  href: string;
}

/** Pill-shaped action with a Source Code Pro label, as on the website ("Talk to an expert"). One primary per view. */
export const Button = React.forwardRef<HTMLButtonElement | HTMLAnchorElement, ButtonProps | ButtonLinkProps>(function Button(
  { variant = "primary", size = "md", icon, iconAfter, loading, children, ...rest }, ref,
) {
  const t = useStrings();
  const inGroup = React.useContext(JoinedContext);
  const inPages = React.useContext(PagesContext);
  const iconOnly = children == null && !!icon;
  const shape = inPages ? page : iconOnly ? cx(square[size], "adv:flex-none") : cx(ownWidth, fills, padding[size], !inGroup && wraps);
  const look = inPages ? (rest["aria-current"] ? cx("adv:border-transparent", selected) : cx(variants[variant], pageOff)) : variants[variant];
  const className = cx(actionShape, text.action, "adv:move-press", focusRing, disabled,
    "adv:relative adv:cursor-pointer adv:border adv:no-underline", placed, height[size], shape, look,
    inGroup ? cx(joined, !iconOnly && joinedWords) : variant === "ghost" && !inPages && quiet(size, iconOnly), loading && "adv:cursor-progress");
  const glyph = size === "sm" && !inPages ? 16 : 20;
  const content = (
    <>
      {loading ? <Spinner size={glyph} label={t.working} /> : icon && <Icon name={icon} size={glyph} />}
      {children}
      {iconAfter && !loading && <Icon name={iconAfter} size={glyph} />}
    </>
  );
  /* While loading, the control stays focusable and announces itself as busy; presses do nothing. A menu opens on the way down, so that is dropped too. */
  const busy = loading ? { "aria-busy": true, "aria-disabled": true, onClick: (e: React.MouseEvent) => e.preventDefault(), onPointerDown: undefined, onMouseDown: undefined, onKeyDown: undefined, onKeyUp: undefined } : undefined;
  return <Pressable ref={ref} data-adv-small="button" className={className} {...own(rest as PressableProps)} {...busy}>{content}</Pressable>;
});

export interface ButtonGroupProps extends PartProps {
  /** Accessible name of the group, e.g. "Text alignment". */
  label: string;
  /** Buttons, or triggers rendered as Buttons. Use the secondary variant: the shared borders draw the joins. */
  children: React.ReactNode;
}

/** Related actions joined into one pill: "Previous / Next", "Save / ▾ more options". */
export function ButtonGroup({ label, children, ...rest }: ButtonGroupProps) {
  return (
    <div role="group" aria-label={label} data-adv-small="button" className={cx(plainEdge, "adv:inline-flex adv:w-fit adv:max-w-full adv:min-w-0 adv:items-stretch", fills)} {...own(rest)}>
      <JoinedContext.Provider value>{children}</JoinedContext.Provider>
    </div>
  );
}

export interface LinkProps extends Locked<React.AnchorHTMLAttributes<HTMLAnchorElement>> {
  /** "inline": underlined link in running text. "arrow": mono call to action with a trailing arrow ("Read the report →"). */
  variant?: "inline" | "arrow";
}

/** The arrow stays with the last word, also when the words take more lines than one. */
function WithArrow({ children }: { children?: React.ReactNode }) {
  const [, first, last] = (typeof children === "string" && /^(.*\s)(\S+)$/s.exec(children)) || [undefined, undefined, children];
  return (
    <>
      {first}
      <span className={last === children ? undefined : "adv:whitespace-nowrap"}>
        {last}<span aria-hidden className="adv:ml-1.5 adv:inline-block adv:transition-[translate] adv:duration-(--adv-motion-quick) adv:ease-(--adv-motion-quick-ease) adv:group-hover:translate-x-0.5 adv:motion-reduce:transition-none">→</span>
      </span>
    </>
  );
}

/** Text link in ink. With `href` it goes through the app router's link (AdvisenseProvider). */
export const Link = React.forwardRef<HTMLAnchorElement, LinkProps>(function Link({ variant = "inline", children, href, ...rest }, ref) {
  const LinkPart = useLink();
  const Part: React.ElementType = href !== undefined ? LinkPart : "a";
  return (
    <Part ref={ref} href={href} data-adv-small="" className={cx("adv:text-ink adv:underline-offset-4 adv:decoration-1", focusRing,
      variant === "inline" ? "adv:underline adv:hover:decoration-2" : cx(ownWidth, touchTarget, "adv:group adv:inline-block adv:no-underline adv:hover:underline", text.action))} {...own(rest)}>
      {variant === "arrow" ? <WithArrow>{children}</WithArrow> : children}
    </Part>
  );
});
