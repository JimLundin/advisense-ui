import * as React from "react";
import { cx, text, type Locked, own } from "../recipes";

/** Information label in capitals: "OUR VISION", "ADVISENSE | OPERATIONAL RISK". */
export function Eyebrow(props: Locked<React.HTMLAttributes<HTMLParagraphElement>>) {
  return <p className={text.eyebrow} {...own(props)} />;
}

export type HeadingSize = "display" | "lg" | "md" | "sm" | "xs";
const headingStyle: Record<HeadingSize, string> = {
  display: "adv:type-display",
  lg: "adv:type-headline-lg",
  md: "adv:type-headline",
  sm: "adv:type-headline-sm",
  xs: "adv:type-headline-xs",
};

export interface HeadingProps extends Locked<React.HTMLAttributes<HTMLHeadingElement>> {
  /** Visual size, one of the headline type styles. Default "md". */
  size?: HeadingSize;
  /** Semantic level. Default h2. */
  as?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
}

/** Playfair Display headline in sentence case. Wrap one word in <em> for the italic emphasis used on the website. */
export function Heading({ size = "md", as: Tag = "h2", ...rest }: HeadingProps) {
  return <Tag className={cx("adv:m-0 adv:text-ink adv:[&_em]:italic", headingStyle[size])} {...own(rest)} />;
}

/** A paragraph of body copy. It stops at a readable line length (720px) however wide its place is. */
export function Text(props: Locked<React.HTMLAttributes<HTMLParagraphElement>>) {
  return <p className="adv:m-0 adv:max-w-180 adv:type-body-ui adv:text-ink" {...own(props)} />;
}

/** Monospace metadata: dates (2026 / 10 / 28), sources, authors. */
export function Meta(props: Locked<React.HTMLAttributes<HTMLSpanElement>>) {
  return <span className={text.meta} {...own(props)} />;
}

/** Horizontal rule. "strong" is the black rule under panel headlines; default is the hairline. */
export function Rule({ strong = false, ...rest }: Locked<React.HTMLAttributes<HTMLHRElement>> & { strong?: boolean }) {
  return <hr className={cx("adv:m-0 adv:border-0 adv:border-t", strong ? "adv:border-current" : "adv:border-hairline")} {...own(rest)} />;
}
