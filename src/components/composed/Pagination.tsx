import * as React from "react";
import { cx, text } from "../../recipes";
import { own, type PartProps } from "../../lock";
import { PagesContext } from "../../contexts";
import { useStrings } from "../../provider";
import { Button } from "../base/Button";

/* ---------- Pagination ---------- */

export interface PaginationProps extends PartProps {
  /** Current page, from 1. */
  page: number;
  /** Number of pages. With one or none, nothing is drawn. */
  pageCount: number;
  /** Called with the page the person asks for. */
  onPageChange: (page: number) => void;
  /** Accessible name of the navigation. Default: the provider's "Pagination"; give each one its own when a page has two. */
  label?: string;
}

/** Always as many places in a row, so that previous and next stay under the pointer of someone who goes through the pages. */
const PLACES = 7;
function pagesToShow(page: number, count: number): Array<number | "gap"> {
  const span = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
  if (count <= PLACES) return span(1, count);
  if (page <= PLACES - 3) return [...span(1, PLACES - 2), "gap", count];
  if (page > count - (PLACES - 3)) return [1, "gap", ...span(count - (PLACES - 3), count)];
  return [1, "gap", page - 1, page, page + 1, "gap", count];
}

/**
 * Page through long lists: previous, numbered pages with gaps, next. Current page is the black pill.
 * Responds to its own width: under 24rem the numbers give way to "3 of 12". With one page or none there is nothing
 * to page through, and it renders nothing. Previous and next stay focusable at the ends (aria-disabled), so the
 * focus of someone paging by keyboard does not drop to the page when they reach the last one.
 */
export function Pagination({ page, pageCount, onPageChange, label, ...rest }: PaginationProps) {
  const t = useStrings();
  if (pageCount <= 1) return null;
  return (
    <div className="adv:@container adv:min-w-0 adv:flex-1">
      <nav aria-label={label ?? t.pagination} className="adv:flex adv:items-center adv:justify-end adv:gap-1" {...own(rest)}>
        <PagesContext.Provider value>
          <Button variant="ghost" size="sm" icon="chevron_left" aria-label={t.previousPage} aria-disabled={page <= 1 || undefined} onClick={() => { if (page > 1) onPageChange(page - 1); }} />
          <span className={cx(text.meta, "adv:whitespace-nowrap adv:px-2 adv:tabular-nums adv:@narrow:hidden")} aria-current="page">{t.pageOf(page, pageCount)}</span>
          <span className="adv:hidden adv:@narrow:contents">
            {pagesToShow(page, pageCount).map((p, i) => p === "gap"
              ? <span key={`g${i}`} className={cx(text.meta, "adv:min-w-(--adv-control-sm) adv:pointer-coarse:min-w-(--adv-control-lg) adv:text-center")}>…</span>
              : <Button key={p} variant="ghost" size="sm" aria-current={p === page ? "page" : undefined} onClick={() => onPageChange(p)}>{p}</Button>)}
          </span>
          <Button variant="ghost" size="sm" icon="chevron_right" aria-label={t.nextPage} aria-disabled={page >= pageCount || undefined} onClick={() => { if (page < pageCount) onPageChange(page + 1); }} />
        </PagesContext.Provider>
      </nav>
    </div>
  );
}
