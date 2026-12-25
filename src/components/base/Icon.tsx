import * as React from "react";
import { own, type Locked } from "../../lock";

export interface IconProps extends Locked<React.HTMLAttributes<HTMLSpanElement>> {
  /** Material Symbols name, e.g. "search", "arrow_forward". */
  name: string;
  /** Pixel size: 16, 20 (default) or 24. */
  size?: 16 | 20 | 24;
  /** Accessible label. Omit for decorative icons (hidden from screen readers). */
  label?: string;
}

/* The box is measured in the glyph's own size: when a reader enlarges only the text, the two grow together. */
const sizes = { 16: "adv:text-[length:calc(16px*var(--adv-text-scale))]", 20: "adv:text-[length:calc(20px*var(--adv-text-scale))]", 24: "adv:text-[length:calc(24px*var(--adv-text-scale))]" } as const;

/** A Google Material Symbols icon (Outlined, weight 300), in the current text colour: black or white only. */
export const Icon = React.forwardRef<HTMLSpanElement, IconProps>(function Icon({ name, size = 20, label, ...rest }, ref) {
  return (
    <span ref={ref} className={`adv:material-symbol adv:size-[1em] adv:flex-none ${sizes[size]}`} aria-hidden={label ? undefined : true}
      role={label ? "img" : undefined} aria-label={label} {...own(rest)}>
      {name}
    </span>
  );
});
