import * as React from "react";
import { type Locked, own } from "../recipes";

export interface IconProps extends Locked<React.HTMLAttributes<HTMLSpanElement>> {
  /** Material Symbols name, e.g. "search", "arrow_forward". */
  name: string;
  /** Pixel size: 16, 20 (default) or 24. */
  size?: 16 | 20 | 24;
  /** Accessible label. Omit for decorative icons (hidden from screen readers). */
  label?: string;
}

const sizes = { 16: "adv:size-4 adv:text-[16px]", 20: "adv:size-5 adv:text-[20px]", 24: "adv:size-6 adv:text-[24px]" } as const;

/** A Google Material Symbols icon (Outlined, weight 300), in the current text colour: black or white only. */
export const Icon = React.forwardRef<HTMLSpanElement, IconProps>(function Icon({ name, size = 20, label, ...rest }, ref) {
  return (
    <span ref={ref} className={`adv:material-symbol ${sizes[size]}`} aria-hidden={label ? undefined : true}
      role={label ? "img" : undefined} aria-label={label} {...own(rest)}>
      {name}
    </span>
  );
});
