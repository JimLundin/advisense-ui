import * as React from "react";
import { cx, text, longWords } from "../../recipes";
import { own, type Locked } from "../../lock";
import { datesIn, keepDates } from "../../content";

/** Information label in capitals: "OUR VISION", "ADVISENSE | OPERATIONAL RISK". */
export const Eyebrow = React.forwardRef<HTMLParagraphElement, Locked<React.HTMLAttributes<HTMLParagraphElement>>>(function Eyebrow(props, ref) {
  return <p ref={ref} className={text.eyebrow} {...own(props)} />;
});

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
  /** Ink rule under the heading: it opens a block of rows, a chart or a table. */
  ruled?: boolean;
  /** Semantic level. Default h2. */
  as?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
}

/** Playfair Display headline in sentence case. Wrap one word in <em> for the italic emphasis used on the website. */
export const Heading = React.forwardRef<HTMLHeadingElement, HeadingProps>(function Heading({ size = "md", as: Tag = "h2", ruled, ...rest }, ref) {
  return <Tag ref={ref} className={cx("adv:m-0 adv:text-ink adv:[&_em]:italic", longWords, headingStyle[size], ruled && "adv:border-b adv:border-rule adv:pb-3")} {...own(rest)} />;
});

/** A paragraph of body copy. It stops at a readable line length (720px) however wide its place is. */
export const Text = React.forwardRef<HTMLParagraphElement, Locked<React.HTMLAttributes<HTMLParagraphElement>>>(function Text({ children, ...rest }, ref) {
  return <p ref={ref} className={text.body} {...own(rest)}>{datesIn(children)}</p>;
});

/** Monospace metadata: dates (2026 / 10 / 28), sources, authors. */
export const Meta = React.forwardRef<HTMLSpanElement, Locked<React.HTMLAttributes<HTMLSpanElement>>>(function Meta({ children, ...rest }, ref) {
  return <span ref={ref} className={text.meta} {...own(rest)}>{React.Children.map(children, keepDates)}</span>;
});

export interface RuleProps extends Locked<React.HTMLAttributes<HTMLHRElement>> {
  /** The black rule under panel headlines instead of a hairline. */
  strong?: boolean;
}

/** Horizontal rule. "strong" is the black rule under panel headlines; default is the hairline. */
export function Rule({ strong = false, ...rest }: RuleProps) {
  return <hr className={cx("adv:m-0 adv:border-0 adv:border-t", strong ? "adv:border-current" : "adv:border-hairline")} {...own(rest)} />;
}
