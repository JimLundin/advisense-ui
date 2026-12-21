import * as React from "react";
import { cx, focusRing, motion, pill, disabled, controlHeight, controlSquare, text, type ControlSize, type Locked } from "../recipes";
import { Icon } from "./Icon";

export type ButtonVariant = "primary" | "secondary" | "accent" | "ghost";

/** Colours of each button variant. Exported for the floating action (AppShell); not part of the package API. */
export const buttonVariant: Record<ButtonVariant, string> = {
  primary: "adv:border-ink adv:bg-ink adv:text-surface adv:hover:border-mid-grey adv:hover:bg-mid-grey adv:hover:text-white",
  secondary: "adv:border-ink adv:bg-transparent adv:text-ink adv:hover:bg-ink adv:hover:text-surface",
  accent: "adv:border-light-green adv:bg-light-green adv:text-on-accent adv:hover:border-light-green-50 adv:hover:bg-light-green-50",
  ghost: "adv:border-transparent adv:bg-transparent adv:text-ink adv:hover:bg-surface-subtle",
};
const padding: Record<ControlSize, string> = { sm: "adv:px-3.5 adv:gap-1.5", md: "adv:px-5 adv:gap-2", lg: "adv:px-7 adv:gap-2" };

export interface ButtonOwnProps {
  /** primary: the one main action (black pill). secondary: outline pill. accent: light-green, for dark or photo grounds. ghost: low emphasis. */
  variant?: ButtonVariant;
  /** Control height: sm 32, md 40 (default), lg 48. */
  size?: ControlSize;
  /** Material Symbols name before the label. With no children, the button is icon-only and needs aria-label. */
  icon?: string;
  /** Material Symbols name after the label, e.g. "arrow_forward". */
  iconAfter?: string;
}

export interface ButtonProps extends ButtonOwnProps, Locked<React.ButtonHTMLAttributes<HTMLButtonElement>> { href?: undefined }
/** Pass href to render the button as a link. */
export interface ButtonLinkProps extends ButtonOwnProps, Locked<React.AnchorHTMLAttributes<HTMLAnchorElement>> { href: string }

/** Pill-shaped action with a Source Code Pro label, as on the website ("Talk to an expert"). One primary per view. */
export const Button = React.forwardRef<HTMLButtonElement | HTMLAnchorElement, ButtonProps | ButtonLinkProps>(function Button(
  { variant = "primary", size = "md", icon, iconAfter, children, ...rest }, ref,
) {
  const iconOnly = children == null && !!icon;
  const className = cx(pill, text.action, motion, focusRing, disabled,
    "adv:cursor-pointer adv:border adv:no-underline", controlHeight[size], iconOnly ? controlSquare[size] : padding[size], buttonVariant[variant]);
  const glyph = size === "sm" ? 16 : 20;
  const content = (
    <>
      {icon && <Icon name={icon} size={glyph} />}
      {children}
      {iconAfter && <Icon name={iconAfter} size={glyph} />}
    </>
  );
  if (rest.href !== undefined) {
    return <a ref={ref as React.Ref<HTMLAnchorElement>} className={className} {...(rest as Locked<React.AnchorHTMLAttributes<HTMLAnchorElement>>)}>{content}</a>;
  }
  return (
    <button ref={ref as React.Ref<HTMLButtonElement>} type="button" className={className} {...(rest as Locked<React.ButtonHTMLAttributes<HTMLButtonElement>>)}>
      {content}
    </button>
  );
});

export interface LinkProps extends Locked<React.AnchorHTMLAttributes<HTMLAnchorElement>> {
  /** "inline": underlined link in running text. "arrow": mono call to action with a trailing arrow ("Read the report →"). */
  variant?: "inline" | "arrow";
}

/** Text link in ink. */
export function Link({ variant = "inline", children, ...rest }: LinkProps) {
  return (
    <a className={cx("adv:text-ink adv:underline-offset-4 adv:decoration-1", focusRing,
      variant === "inline" ? "adv:underline adv:hover:decoration-2" : cx("adv:group adv:inline-flex adv:items-center adv:gap-1.5 adv:no-underline adv:hover:underline", text.action))} {...rest}>
      {children}
      {variant === "arrow" && <span aria-hidden className="adv:transition-transform adv:group-hover:translate-x-0.5 adv:motion-reduce:transition-none">→</span>}
    </a>
  );
}
