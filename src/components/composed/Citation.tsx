import * as React from "react";
import { Popover as BasePopover } from "@base-ui/react/popover";
import { cx, focusRing, motion, ownWidth, sourceMark, text } from "../../recipes";
import { own, type PartProps } from "../../lock";
import { away, safeHref } from "../../markdown";
import { numbersOf, type Source } from "../../sources";
import { useStrings } from "../../provider";
import { Link } from "../base/Button";
import { Popover, PopoverContent } from "../base/Popover";

export type { Source };

/** The sources in full. Internal: what a Citation and a box of a NodeGraph open. */
export function SourceRows({ sources }: { sources: readonly Source[] }) {
  return (
    <ul className="adv:m-0 adv:flex adv:list-none adv:flex-col adv:gap-3 adv:p-0">
      {sources.map(({ number, title, description, meta, href: address }) => {
        const href = address === undefined ? undefined : safeHref(address);
        return (
          <li key={number} className="adv:flex adv:min-w-0 adv:items-baseline adv:gap-2">
            <span className={cx(sourceMark, "adv:flex-none")}>{number}</span>
            <span className="adv:flex adv:min-w-0 adv:flex-1 adv:flex-col adv:gap-1 adv:type-body-sm adv:wrap-anywhere">
              <span className="adv:font-medium">{href === undefined ? title : <Link href={href} {...away(href)}>{title}</Link>}</span>
              {description && <span>{description}</span>}
              {meta && <span className={text.help}>{meta}</span>}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

export interface CitationProps extends PartProps {
  /** What the words before it build on. Several stand in one mark and open together. */
  sources: readonly Source[];
}

/**
 * A small mark in a line of text that says what the words before it build on. A press opens the sources where one reads.
 * It never makes the line taller. In a Markdown text you don't need it: give that its `sources`.
 */
export function Citation({ sources, ...rest }: CitationProps) {
  const t = useStrings();
  if (!sources.length) return null;
  const numbers = numbersOf(sources), name = t.sourcesNamed(numbers, sources.length);
  return (
    <Popover>
      <BasePopover.Trigger aria-label={name} className={cx(sourceMark, ownWidth, focusRing, motion, "adv:relative adv:-top-px adv:-my-1 adv:ml-0.5 adv:cursor-pointer adv:hover:bg-chosen adv:hover:text-chosen-ink adv:data-popup-open:bg-chosen adv:data-popup-open:text-chosen-ink",
        /* As wide as a finger, but no higher than reaches the mark in the next line. */
        "adv:pointer-coarse:after:absolute adv:pointer-coarse:after:top-1/2 adv:pointer-coarse:after:left-1/2 adv:pointer-coarse:after:h-7 adv:pointer-coarse:after:w-full adv:pointer-coarse:after:min-w-11 adv:pointer-coarse:after:-translate-1/2 adv:pointer-coarse:after:content-['']")} {...own(rest)}>{numbers}</BasePopover.Trigger>
      <PopoverContent aria-label={name}><SourceRows sources={sources} /></PopoverContent>
    </Popover>
  );
}
