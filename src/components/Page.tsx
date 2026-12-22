import * as React from "react";
import { cx, text, longWords, slot, pageGutter, rhythm, rhythmGap, type Locked, own } from "../recipes";
import { EdgeRowsContext } from "../hooks";
import { Breadcrumb, type BreadcrumbProps } from "./Breadcrumb";


/* ---------- Page ---------- */

export interface PageProps extends Locked<Omit<React.HTMLAttributes<HTMLElement>, "title">> {
  /** The path to this page, above the title. The last item is the page itself. */
  breadcrumb?: BreadcrumbProps["items"];
  eyebrow?: string;
  /** The page's h1. */
  title?: React.ReactNode;
  /** "h2" when the screen already has its h1: a Page in a SplitView pane under a page title or beside a titled list. */
  titleAs?: "h1" | "h2";
  description?: React.ReactNode;
  /** Page-level actions beside the title. They wrap under it on narrow screens. */
  actions?: React.ReactNode;
  /** "default" grows to content-max (1280px); "narrow" (720px) for forms and reading. */
  width?: "default" | "narrow";
  /** "working" (default) for application views; "reading" gives editorial pages more air between sections. */
  spacing?: "working" | "reading";
  children?: React.ReactNode;
}

/**
 * The content column of a view: gutters and vertical rhythm, and the page title. A Page is a slot: it and everything
 * in it respond to the width the Page was given (the window, a SplitView pane, a narrow column), not to the window.
 * It centres in its place unless that place publishes --adv-page-margin (a SplitView pane sets 0, to start at its edge).
 */
export function Page({ breadcrumb, eyebrow, title, titleAs: Title = "h1", description, actions, width = "default", spacing = "working", children, ...rest }: PageProps) {
  return (
    <div data-adv-page className={slot}>
      <div className={cx(pageGutter, "adv:mx-(--adv-page-margin,auto) adv:w-full adv:type-body-ui adv:text-ink",
        spacing === "reading" ? "adv:flex adv:flex-col adv:gap-12 adv:py-12 adv:@medium/slot:gap-16 adv:@medium/slot:py-16 adv:@large/slot:gap-20 adv:@large/slot:py-20" : cx(rhythm, "adv:py-6 adv:@medium/slot:py-8 adv:@large/slot:py-12 adv:short:py-4"),
        width === "narrow" ? "adv:max-w-180" : "adv:max-w-(--adv-content-max)")} {...own(rest)}>
        {(title || eyebrow || actions || breadcrumb) && (
          <header className="adv:flex adv:flex-wrap adv:items-end adv:justify-between adv:gap-4">
            <div className="adv:flex adv:max-w-full adv:min-w-0 adv:flex-col adv:gap-2">
              {breadcrumb && <Breadcrumb items={breadcrumb} />}
              {eyebrow && <p className={text.eyebrow}>{eyebrow}</p>}
              {title && <Title className={cx(longWords, "adv:m-0 adv:type-headline-sm adv:text-ink adv:@medium/slot:type-headline adv:@large/slot:type-headline-lg adv:short:type-headline-sm adv:[&_em]:italic")}>{title}</Title>}
              {description && <p className="adv:m-0 adv:max-w-180 adv:type-body-ui adv:text-ink">{description}</p>}
            </div>
            {actions && <div className="adv:flex adv:flex-wrap adv:items-center adv:gap-2">{actions}</div>}
          </header>
        )}
        <EdgeRowsContext.Provider value={false}>{children}</EdgeRowsContext.Provider>
      </div>
    </div>
  );
}

/* ---------- Grid ---------- */

export interface GridProps extends Locked<React.HTMLAttributes<HTMLDivElement>> {
  /** Smallest tile width: "sm" 148px (key figures), "md" 280px (cards, default), "lg" 360px (charts, panels). */
  tile?: "sm" | "md" | "lg";
  /** Gap: "md" 24px (default) or "sm" 16px. */
  gap?: "sm" | "md";
}
const tileCols = {
  /* Exactly four key figures stand four across or two by two, never three and one: under the width of four, a tile takes half. */
  sm: cx("adv:grid-cols-[repeat(auto-fit,minmax(min(var(--adv-tile-sm),100%),1fr))] adv:[--adv-tile-four:calc(var(--adv-tile-sm)*4+var(--adv-tile-gap)*3)]",
    "adv:has-[>:nth-child(4):last-child]:grid-cols-[repeat(auto-fit,minmax(min(clamp(var(--adv-tile-sm),calc((var(--adv-tile-four)-100%)*999),calc(50%-var(--adv-tile-gap)/2-1px)),100%),1fr))]"),
  md: "adv:grid-cols-[repeat(auto-fit,minmax(min(var(--adv-tile-md),100%),1fr))]",
  lg: "adv:grid-cols-[repeat(auto-fit,minmax(min(var(--adv-tile-lg),100%),1fr))]",
} as const;
const gridGap = { sm: "adv:[--adv-tile-gap:var(--adv-space-2)] adv:gap-4", md: "adv:[--adv-tile-gap:var(--adv-space-3)] adv:gap-6" } as const;

/**
 * Tiles that reflow by themselves: as many columns as fit at the tile's smallest width, one column on phones.
 * No breakpoints to set, so it adapts the same way in a full page, a pane or a dialog.
 */
export function Grid({ tile = "md", gap = "md", ...rest }: GridProps) {
  return <div className={cx("adv:grid adv:w-full adv:min-w-0", tileCols[tile], gridGap[gap])} {...own(rest)} />;
}

/* ---------- Columns ---------- */

export interface ColumnsProps extends Locked<React.HTMLAttributes<HTMLDivElement>> {
  /** The side column: details, people, related items. Usually Sections. */
  side: React.ReactNode;
  /** The main column. It takes the rest of the width. */
  children: React.ReactNode;
}
/** A column's edges are not the page's, so nothing in it reaches out through the Page gutter. */
const column = cx("adv:[--adv-gutter:0px] adv:min-w-0", rhythm);

/**
 * A main column with a 320px side column beside it, or below it when there is no room for both (under 840px of its
 * own width). Both columns space their content as a Page does. Main comes first for keyboards and screen readers.
 */
export function Columns({ side, children, ...rest }: ColumnsProps) {
  return (
    <div className="adv:@container/columns adv:w-full adv:min-w-0" {...own(rest)}>
      <div className={cx(rhythmGap, "adv:grid adv:grid-cols-[minmax(0,1fr)] adv:@columns/columns:grid-cols-[minmax(0,1fr)_var(--adv-side-width)]")}>
        <div className={column}>{children}</div>
        <div className={column}>{side}</div>
      </div>
    </div>
  );
}

/* ---------- Action bar ---------- */

/**
 * The actions that finish a task page (Save, Submit). In a narrow slot (a phone, a narrow pane) it sticks to the
 * bottom of the screen, above the navigation bar, with full-width buttons within thumb reach, and reaches the
 * slot's edges through the Page gutter. From container-medium up it is a right-aligned row under the content.
 * Put the primary action last.
 */
export function ActionBar({ children }: { children: React.ReactNode }) {
  return (
    <div data-adv-action-bar className={cx(
      "adv:sticky adv:bottom-[var(--adv-shell-bottom,0px)] adv:z-(--adv-layer-bar) adv:mx-[calc(var(--adv-gutter,0px)*-1)] adv:flex adv:gap-2 adv:border-t adv:border-hairline adv:bg-surface adv:px-[var(--adv-gutter,0px)] adv:pt-3 adv:pb-[calc(var(--adv-space-1)+var(--adv-space-half)+var(--adv-shell-safe-bottom,env(safe-area-inset-bottom,0px)))] adv:*:min-w-0 adv:*:flex-1",
      "adv:@medium/slot:static adv:@medium/slot:mx-0 adv:@medium/slot:justify-end adv:@medium/slot:px-0 adv:@medium/slot:pt-6 adv:@medium/slot:pb-0 adv:@medium/slot:*:flex-none")}>
      {children}
    </div>
  );
}

/* ---------- Stack ---------- */

export interface StackProps extends Locked<React.HTMLAttributes<HTMLDivElement>> {
  /** "column" (default) stacks blocks; "row" lines items up and wraps them when they run out of room. */
  direction?: "column" | "row";
  /** "none", "xs" 8px, "sm" 16px, "md" 24px (default). */
  gap?: "none" | "xs" | "sm" | "md";
}
const stackGap = { none: "", xs: "adv:gap-2", sm: "adv:gap-4", md: "adv:gap-6" } as const;

/** Even spacing between blocks, so apps never set margins between components. */
export function Stack({ direction = "column", gap = "md", ...rest }: StackProps) {
  return <div className={cx("adv:flex adv:min-w-0", direction === "row" ? "adv:flex-row adv:flex-wrap adv:items-center" : "adv:flex-col", stackGap[gap])} {...own(rest)} />;
}
