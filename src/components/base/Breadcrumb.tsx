import * as React from "react";
import { cx, focusRing, text, touchTarget } from "../../recipes";
import { own, type PartProps } from "../../lock";
import { Anchor, useStrings } from "../../provider";

/* ---------- Breadcrumb ---------- */

export interface BreadcrumbProps extends PartProps {
  /** The pages from the top to the current one. The last item needs no `href`. */
  items: Array<{ label: string; href?: string }>;
}
/** The path to the current page. The last item is the page itself and is not a link. */
export function Breadcrumb({ items, ...rest }: BreadcrumbProps) {
  const t = useStrings();
  return (
    <nav aria-label={t.breadcrumb} {...own(rest)}>
      <ol className={cx(text.eyebrow, "adv:m-0 adv:flex adv:list-none adv:flex-wrap adv:gap-2 adv:p-0")}>
        {items.map((it, i) => {
          const last = i === items.length - 1;
          return (
            <li key={i} className="adv:flex adv:max-w-full adv:gap-2">
              {i > 0 && <span aria-hidden>/</span>}
              {last || !it.href ? <span aria-current={last ? "page" : undefined} className={cx("adv:min-w-0", last && "adv:text-ink")}>{it.label}</span>
                : <Anchor href={it.href} className={cx("adv:min-w-0 adv:text-current adv:no-underline adv:hover:text-ink adv:hover:underline", focusRing, touchTarget)}>{it.label}</Anchor>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
