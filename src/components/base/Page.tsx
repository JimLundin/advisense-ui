import * as React from "react";
import { cx, text, longWords, slot, pageGutter, talkColumn, noGutter, rhythm, rhythmGap, innerRhythm, actionRow, quietEnd, looseEnds, focusRing, touchTarget, footBar } from "../../recipes";
import { own, type Locked, type PartProps } from "../../lock";
import { datesIn, wordsIn } from "../../content";
import { EdgeRowsContext } from "../../contexts";
import { createJoining, JoiningContext } from "../../joining";
import { useReveal } from "../../focus";
import { useScrollbars } from "../../measure";
import { useRegisterBar } from "../../presence";
import { useRooms, useSmoothHeight } from "../../motion";
import { Icon } from "./Icon";
import { Breadcrumb, type BreadcrumbProps } from "./Breadcrumb";

/* ---------- Page ---------- */

export interface PageProps extends Locked<Omit<React.HTMLAttributes<HTMLElement>, "title">> {
  /** The path to this page, above the title. The last item is the page itself. */
  breadcrumb?: BreadcrumbProps["items"];
  /** Small label above the title: the client, the period. */
  eyebrow?: string;
  /** The page's h1. */
  title?: React.ReactNode;
  /** "h2" when the screen already has its h1: a Page in a SplitView pane under a page title or beside a titled list. */
  titleAs?: "h1" | "h2";
  /** One or two lines under the title. */
  description?: React.ReactNode;
  /** Page-level actions beside the title. They wrap under it on narrow screens. */
  actions?: React.ReactNode;
  /** "default" grows to content-max (1280px); "narrow" (720px) for forms and reading. */
  width?: "default" | "narrow";
  /** "working" (default) for application views; "reading" gives editorial pages more air between sections. */
  spacing?: "working" | "reading";
  /** "center" puts a page that holds one short thing in the middle of the screen: sign-in, a wait, a dead end. It is narrow by itself. Default "start". */
  position?: "start" | "center";
  children?: React.ReactNode;
}

/**
 * The content column of a view: gutters and vertical rhythm, and the page title. A Page is a slot: it and everything
 * in it respond to the width the Page was given (the window, a SplitView pane, a narrow column), not to the window.
 * It centres in its place unless that place publishes --adv-page-margin (a SplitView pane sets 0, to start at its edge).
 */
export function Page({ breadcrumb, eyebrow, title, titleAs: Title = "h1", description, actions, width = "default", spacing = "working", position = "start", children, ...rest }: PageProps) {
  /* The questions of a conversation and the box under it find each other here. */
  const [joining] = React.useState(createJoining);
  const rooms = useRooms<HTMLDivElement>();
  useScrollbars();
  return (
    <div ref={rooms} data-adv-page className={slot}>
      <div className={cx(pageGutter, width === "default" && position === "start" && talkColumn, "adv:mx-(--adv-page-margin,auto) adv:w-full adv:type-body-ui adv:text-ink",
        spacing === "reading" ? "adv:flex adv:flex-col adv:gap-12 adv:[--adv-gutter-block:--spacing(12)] adv:@medium/slot:gap-16 adv:@medium/slot:[--adv-gutter-block:--spacing(16)] adv:@large/slot:gap-20 adv:@large/slot:[--adv-gutter-block:--spacing(20)]"
          : cx(rhythm, "adv:[--adv-gutter-block:--spacing(6)] adv:@medium/slot:[--adv-gutter-block:--spacing(8)] adv:@large/slot:[--adv-gutter-block:--spacing(12)] adv:short:[--adv-gutter-block:--spacing(4)]"),
        "adv:pt-[calc(var(--adv-gutter-block)+var(--adv-lift,0px))] adv:print:[--adv-lift:0px] adv:pb-(--adv-gutter-block) adv:talk-end",
        /* A conversation: the message box stands at the foot of the place, also when there is little to read. */
        "adv:has-[>[data-adv-message-bar]]:min-h-(--adv-fill,calc(100dvh-var(--adv-shell-top,0px)-var(--adv-shell-bottom,0px))) adv:has-[>[data-adv-message-bar]]:pb-0 adv:print:has-[>[data-adv-message-bar]]:min-h-0",
        position === "center" && "adv:min-h-(--adv-fill,calc(100dvh-var(--adv-shell-top,0px)-var(--adv-shell-bottom,0px))) adv:justify-center",
        position === "center" ? "adv:max-w-110" : width === "narrow" ? "adv:max-w-180" : "adv:max-w-(--adv-content-max)")} {...own(rest)}>
        {(title || eyebrow || actions || breadcrumb) && (
          <header className={cx("adv:flex adv:flex-wrap adv:justify-between adv:gap-4", breadcrumb || eyebrow || description ? "adv:items-end" : "adv:items-center")}>
            <div className="adv:flex adv:max-w-full adv:min-w-0 adv:flex-col adv:gap-2">
              {breadcrumb && <Breadcrumb items={breadcrumb} />}
              {eyebrow && <p className={text.eyebrow}>{eyebrow}</p>}
              {title && <Title className={cx(longWords, "adv:m-0 adv:type-headline-sm adv:text-ink adv:@medium/slot:type-headline adv:@large/slot:type-headline-lg adv:short:type-headline-sm adv:[&_em]:italic")}>{title}</Title>}
              {description && <p className={text.body}>{datesIn(description)}</p>}
            </div>
            {actions && <div className={cx(actionRow, quietEnd)}>{actions}</div>}
          </header>
        )}
        <EdgeRowsContext.Provider value={false}><JoiningContext.Provider value={joining}>{children}</JoiningContext.Provider></EdgeRowsContext.Provider>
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
  /*
   * Up to six key figures stand in rows without a hole. While they don't all fit in one row, a tile takes its share of the
   * next number that does: four stand two by two, and five and six three across, or two where three don't fit. Of three and
   * five the last row is filled by wider ones.
   */
  sm: cx("adv:grid-cols-[repeat(auto-fit,minmax(min(var(--adv-tile-sm),100%),1fr))] adv:[--adv-tile-half:calc(50%-var(--adv-tile-gap)/2-1px)] adv:[--adv-tile-third:calc((100%-var(--adv-tile-gap)*2)/3-1px)]",
    "adv:has-[>:nth-child(3):last-child]:flex adv:has-[>:nth-child(3):last-child]:flex-wrap adv:has-[>:nth-child(3):last-child]:*:flex-[1_1_min(var(--adv-tile-sm),100%)]",
    "adv:has-[>:nth-child(4):last-child]:grid-cols-[repeat(auto-fit,minmax(min(clamp(var(--adv-tile-sm),calc((var(--adv-tile-sm)*4+var(--adv-tile-gap)*3-100%)*999),var(--adv-tile-half)),100%),1fr))]",
    "adv:has-[>:nth-child(5):last-child]:flex adv:has-[>:nth-child(5):last-child]:flex-wrap adv:has-[>:nth-child(5):last-child]:*:flex-[1_1_min(clamp(var(--adv-tile-sm),calc((var(--adv-tile-sm)*5+var(--adv-tile-gap)*4-100%)*999),var(--adv-tile-third)),100%)]",
    "adv:has-[>:nth-child(6):last-child]:grid-cols-[repeat(auto-fit,minmax(min(clamp(var(--adv-tile-sm),calc((var(--adv-tile-sm)*6+var(--adv-tile-gap)*5-100%)*999),var(--adv-tile-third)),100%),1fr))]"),
  md: "adv:grid-cols-[repeat(auto-fit,minmax(min(var(--adv-tile-md),100%),1fr))]",
  lg: "adv:grid-cols-[repeat(auto-fit,minmax(min(var(--adv-tile-lg),100%),1fr))]",
} as const;
const gridGap = { sm: "adv:[--adv-tile-gap:var(--adv-grid-gap-small)] adv:gap-(--adv-tile-gap)", md: "adv:[--adv-tile-gap:var(--adv-grid-gap-medium)] adv:gap-(--adv-tile-gap)" } as const;

/**
 * Tiles that reflow by themselves: as many columns as fit at the tile's smallest width, one column on phones.
 * Up to six key figures (`tile="sm"`) fill their rows, whatever the width.
 * No breakpoints to set, so it adapts the same way in a full page, a pane or a dialog.
 */
export function Grid({ tile = "md", gap = "md", ...rest }: GridProps) {
  return <div className={cx("adv:grid adv:w-full adv:min-w-0", tileCols[tile], gridGap[gap])} {...own(rest)} />;
}

/* ---------- Columns ---------- */

interface ColumnsBase extends Locked<React.HTMLAttributes<HTMLDivElement>> {
  /** The side column: details, people, related items (usually Sections), or filters and contents when it comes first. */
  side: React.ReactNode;
  /** The main column. It takes the rest of the width. */
  children: React.ReactNode;
}
interface ColumnsSideEnd extends ColumnsBase {
  /** "end" (default): after the main column, and below it when narrow. "start": before it, and folded above it when narrow. */
  sidePosition?: "end";
  sideLabel?: undefined;
  sideNote?: undefined;
}
interface ColumnsSideStart extends ColumnsBase {
  sidePosition: "start";
  /** Names a side column that comes first ("Filters", "On this page"). When narrow, it is the button that unfolds the column. */
  sideLabel: string;
  /** A short state beside the label, readable while the column is folded: "2 chosen". */
  sideNote?: string;
}
export type ColumnsProps = ColumnsSideEnd | ColumnsSideStart;
/** A column's edges are not the page's, so nothing in it reaches out through the Page gutter. */
const column = cx(noGutter, "adv:min-w-0", rhythm);
const columnsGrid = cx(rhythmGap, "adv:grid adv:grid-cols-[minmax(0,1fr)]");

/**
 * A main column with a side column beside it when there is room for both (from 840px of its own width). Both columns
 * space their content as a Page does. The order on screen is the order for keyboards and screen readers.
 * - At the end (default): 320px, for facts and people. When narrow it is below the main column.
 * - At the start: 240px, for what a person uses before the content, such as filters or the contents of an article.
 *   When narrow it folds to one line above the main column and unfolds in place.
 */
export function Columns({ side, sidePosition = "end", sideLabel, sideNote, children, ...rest }: ColumnsProps) {
  return (
    <div className="adv:@container/columns adv:w-full adv:min-w-0" {...own(rest)}>
      {sidePosition === "start" ? (
        <div className={cx(columnsGrid, "adv:@columns/columns:grid-cols-[var(--adv-side-width-start)_minmax(0,1fr)]")}>
          <SideStart label={sideLabel ?? ""} note={sideNote}>{side}</SideStart>
          <div className={column}>{children}</div>
        </div>
      ) : (
        <div className={cx(columnsGrid, "adv:@columns/columns:grid-cols-[minmax(0,1fr)_var(--adv-side-width)]")}>
          <div className={column}>{children}</div>
          <div className={column}>{side}</div>
        </div>
      )}
    </div>
  );
}

/** The side column that comes first. The same content in both shapes, so what is typed or ticked in it stays when the shape changes. */
function SideStart({ label, note, children }: { label: string; note?: string; children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);
  const id = React.useId();
  /* Folding is a matter of width, so it is done in CSS and only the browser knows whether the panel shows. */
  const panel = useReveal<HTMLDivElement>(() => setOpen(true), (el) => el.getClientRects().length === 0);
  const fold = useSmoothHeight<HTMLDivElement>();
  const line = "adv:w-full adv:items-center adv:gap-3 adv:py-3 adv:text-ink";
  const words = <><span className={cx(text.action, "adv:min-w-0")}>{label}</span>{note && <span className={cx(text.meta, "adv:flex-none")}>{note}</span>}</>;
  return (
    <div ref={fold} role="group" aria-label={label} className={cx(noGutter, "adv:min-w-0 adv:border-t adv:border-rule adv:border-b adv:border-b-hairline adv:@columns/columns:border-b-0")}>
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}
        className={cx(line, focusRing, touchTarget, "adv:flex adv:cursor-pointer adv:border-0 adv:bg-transparent adv:px-0 adv:text-left adv:@columns/columns:hidden")}>
        <Icon name={open ? "remove" : "add"} />{words}
      </button>
      <div className={cx(line, "adv:hidden adv:@columns/columns:flex")}>{words}</div>
      <div id={id} ref={panel} data-adv-folded={open ? undefined : ""} className={cx(innerRhythm, "adv:pt-1 adv:pb-6 adv:@columns/columns:pb-0", !open && "adv:@max-columns/columns:hidden")}>{children}</div>
    </div>
  );
}

/* ---------- Action bar ---------- */

/**
 * The actions that finish a task page (Save, Submit). In a narrow slot (a phone, a narrow pane) it sticks to the
 * bottom of the screen, above the navigation bar, with full-width buttons within thumb reach, and reaches the
 * slot's edges through the Page gutter; on a short screen (or a page zoomed in far) it stays at the end of the page. From container-medium up it is a right-aligned row under the content.
 * Put the primary action last. The buttons share the width; a status, a checkbox or words beside them keep their own.
 */
export function ActionBar({ children, ...rest }: PartProps & { children: React.ReactNode }) {
  const bar = React.useRef<HTMLDivElement>(null);
  useRegisterBar(bar);
  return (
    <div ref={bar} data-adv-action-bar className={cx(
      footBar, "adv:has-[>*>[data-adv-small=button]:nth-child(1_of_:not(:empty)):nth-last-child(1_of_:not(:empty))]:[--adv-bar-pad:var(--adv-bar-pad-single)] adv:[--adv-button-grow:1] adv:[--adv-button-basis:0%] adv:mt-(--adv-fill-room,0px) adv:short:static adv:short:after:hidden",
      "adv:@medium/slot:rounded-none adv:@medium/slot:border-hairline adv:@medium/slot:bg-transparent adv:@medium/slot:shadow-none adv:@medium/slot:no-glass adv:@medium/slot:after:hidden adv:@medium/slot:static adv:@medium/slot:z-auto adv:@medium/slot:mt-0 adv:@medium/slot:mr-0 adv:@medium/slot:ml-0 adv:@medium/slot:pr-0 adv:@medium/slot:pl-0 adv:@medium/slot:pt-6 adv:@medium/slot:pb-0 adv:@medium/slot:[--adv-button-grow:0] adv:@medium/slot:[--adv-button-basis:auto]")} {...own(rest)}>
      <div className={cx(actionRow, looseEnds, "adv:not-has-[>[data-adv-small=button]:nth-child(1_of_:not(:empty)):nth-last-child(1_of_:not(:empty))]:min-h-(--adv-control-md) adv:flex-1 adv:@max-medium/slot:[--adv-control-sm:var(--adv-control-md)] adv:@medium/slot:justify-end adv:@medium/slot:[--adv-write-side:0px]")}>{wordsIn(children)}</div>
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
  return <div data-adv-yields={direction === "row" ? "" : undefined} className={cx("adv:flex adv:min-w-0", direction === "row" ? "adv:flex-row adv:flex-wrap adv:items-center" : "adv:flex-col", stackGap[gap])} {...own(rest)} />;
}
