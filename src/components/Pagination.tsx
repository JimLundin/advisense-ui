import * as React from "react";
import { cx, focusRing, pill, selected, hoverQuiet, text, controlHeight } from "../recipes";
import { own, type PartProps } from "../lock";
import { useStrings } from "../provider";
import { Icon } from "./Icon";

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

function pagesToShow(page: number, count: number): Array<number | "gap"> {
  const set = new Set([1, count, page - 1, page, page + 1].filter((p) => p >= 1 && p <= count));
  const sorted = [...set].sort((a, b) => a - b);
  const out: Array<number | "gap"> = [];
  sorted.forEach((p, i) => {
    const prev = sorted[i - 1];
    if (i && p - prev === 2) out.push(prev + 1); // one hidden page: show it instead of a gap
    else if (i && p - prev > 2) out.push("gap");
    out.push(p);
  });
  return out;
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
  const shape = cx(pill, text.action, focusRing, controlHeight.sm, "adv:min-w-(--adv-control-sm) adv:pointer-coarse:min-w-(--adv-control-lg) adv:cursor-pointer adv:px-2");
  const btn = cx(shape, hoverQuiet, "adv:text-ink adv:aria-disabled:cursor-not-allowed adv:aria-disabled:bg-transparent adv:aria-disabled:text-hairline");
  return (
    <div className="adv:@container adv:min-w-0 adv:flex-1">
      <nav aria-label={label ?? t.pagination} className="adv:flex adv:items-center adv:justify-end adv:gap-1" {...own(rest)}>
        <button type="button" className={btn} aria-disabled={page <= 1 || undefined} onClick={() => { if (page > 1) onPageChange(page - 1); }} aria-label={t.previousPage}><Icon name="chevron_left" /></button>
        <span className={cx(text.meta, "adv:whitespace-nowrap adv:px-2 adv:tabular-nums adv:@narrow:hidden")} aria-current="page">{t.pageOf(page, pageCount)}</span>
        <span className="adv:hidden adv:@narrow:contents">
          {pagesToShow(page, pageCount).map((p, i) => p === "gap"
            ? <span key={`g${i}`} className={cx(text.meta, "adv:min-w-6 adv:text-center")}>…</span>
            : <button key={p} type="button" className={p === page ? cx(shape, selected) : btn} aria-current={p === page ? "page" : undefined} onClick={() => onPageChange(p)}>{p}</button>)}
        </span>
        <button type="button" className={btn} aria-disabled={page >= pageCount || undefined} onClick={() => { if (page < pageCount) onPageChange(page + 1); }} aria-label={t.nextPage}><Icon name="chevron_right" /></button>
      </nav>
    </div>
  );
}
