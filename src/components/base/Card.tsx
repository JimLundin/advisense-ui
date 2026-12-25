import * as React from "react";
import { cx, longWords, focusRing, focusRingInset, groundMarked, text } from "../../recipes";
import { own, type Locked } from "../../lock";
import { keepDates } from "../../content";
import { useFitText } from "../../measure";
import { Anchor, Pressable, type PressableProps } from "../../provider";
import { Eyebrow, Heading } from "./Typography";
import { Tag } from "./Tag";
import { Icon } from "./Icon";

export interface CardProps extends Locked<React.HTMLAttributes<HTMLElement>> {
  /** Light-green block without an image, for the one highlighted item in a row. */
  accent?: boolean;
  /** Link target; the whole card becomes the link. */
  href?: string;
  /** URL of the photo above the text. */
  image?: string;
  /** What the photo shows. Leave it out for a photo that only decorates. */
  imageAlt?: string;
  /** Kind of content above the title: "Article", "Report". */
  eyebrow?: string;
  /** Title of the article or report. */
  title: string;
  /** The title's heading element, so the page outline stays in order: "h2" directly under the page title, "h3" (default) inside a titled section. The look does not change. */
  titleAs?: "h2" | "h3" | "h4";
  /** What it is about. Cut off after two lines. */
  description?: string;
  /** Topics, shown as Tags. They are labels, not links. */
  tags?: string[];
  /** Mono line at the bottom: date, author or reading time. */
  meta?: string;
}

/** Insight or article teaser: image, eyebrow, Playfair title, tags and a two-line description. */
export const Card = React.forwardRef<HTMLElement, CardProps>(function Card({ accent, href, image, imageAlt = "", eyebrow, title, titleAs = "h3", description, tags, meta, ...rest }, ref) {
  const titleNode = href ? (
    <Anchor href={href} className={cx("adv:text-current adv:no-underline adv:after:absolute adv:after:inset-0 adv:group-hover:underline adv:group-hover:underline-offset-4 adv:group-hover:decoration-1", focusRing)}>{title}</Anchor>
  ) : title;
  return (
    <article ref={ref} className={cx("adv:group adv:relative adv:flex adv:min-w-0 adv:flex-col adv:gap-3", accent ? cx(groundMarked, "adv:rounded-(--adv-shape-surface) adv:p-6") : "adv:text-ink")} {...own(rest)}>
      {image && !accent && (
        <div className="adv:aspect-4/3 adv:rounded-(--adv-shape-surface) adv:overflow-hidden adv:bg-surface-subtle">
          <img src={image} alt={imageAlt} className="adv:size-full adv:object-cover adv:transition-transform adv:duration-(--adv-motion-move) adv:ease-(--adv-motion-move-ease) adv:group-hover:scale-103 adv:motion-reduce:transition-none" />
        </div>
      )}
      {eyebrow && <p className={accent ? text.eyebrow : text.eyebrowMuted}>{eyebrow}</p>}
      <Heading as={titleAs} size="xs">{titleNode}</Heading>
      {tags && tags.length > 0 && (
        <div className="adv:flex adv:flex-wrap adv:gap-1.5">{tags.map((t, i) => <Tag key={i}>{t}</Tag>)}</div>
      )}
      {description && <p className={cx("adv:m-0 adv:line-clamp-2 adv:type-body-sm", text.muted)}>{keepDates(description)}</p>}
      {meta && <span className={text.meta}>{keepDates(meta)}</span>}
    </article>
  );
});

export interface StatProps extends Locked<React.HTMLAttributes<HTMLDivElement>> {
  /** What the figure counts. */
  label: string;
  /** The figure, written out: "1,284", "SEK 4.2 m". */
  value: string;
  /** Change against the previous period, e.g. "+12% vs Q2". Shown in ink: whether a rise is good depends on the metric, so it is not colour-coded. */
  delta?: string;
  /** Adds an up or down arrow. */
  trend?: "up" | "down";
  /** One line under the figure: what it covers. */
  description?: string;
  /** Light-green block instead of the black top rule, for the one key figure. */
  accent?: boolean;
  /** The figure drawn, along the foot of the tile: a Sparkline of its course, or a Meter of how much of a limit is used. */
  children?: React.ReactNode;
}

/** Key figure: mono label, large Playfair number, optional change and description. A long value breaks between words and gets smaller before it breaks inside one. */
export const Stat = React.forwardRef<HTMLDivElement, StatProps>(function Stat({ label, value, delta, trend, description, accent, children, ...rest }, ref) {
  const fitted = useFitText<HTMLSpanElement>(value);
  return (
    <div ref={ref} className={cx("adv:flex adv:min-w-0 adv:flex-col adv:gap-2 adv:rounded-(--adv-shape-surface)", accent ? cx(groundMarked, "adv:border-t adv:border-(--adv-panel-top) adv:p-4") : "adv:border-t adv:border-(--adv-panel-top) adv:bg-figure adv:px-(--adv-figure-inset) adv:py-4 adv:text-ink adv:shadow-(--adv-shadow-panel)")} {...own(rest)}>
      <Eyebrow>{label}</Eyebrow>
      <span className="adv:type-headline-lg"><span ref={fitted} className="adv:block adv:max-w-full adv:text-[length:calc(1em*var(--adv-fit,1))] adv:leading-[1.1] adv:wrap-anywhere">{keepDates(value)}</span></span>
      {delta && (
        <span className={cx(text.fieldLabel, "adv:inline-flex adv:items-center adv:gap-1")}>
          {trend && <Icon name={trend === "up" ? "arrow_upward" : "arrow_downward"} size={16} />}
          <span className="adv:min-w-0">{delta}</span>
        </span>
      )}
      {description && <p className={text.help}>{keepDates(description)}</p>}
      {/* At the foot, so that the drawings of a row of tiles stand on one line whatever is written above them. */}
      {children != null && <div className="adv:mt-auto adv:pt-1 adv:[--adv-line-height:--spacing(10)]">{children}</div>}
    </div>
  );
});

/* ---------- Tile ---------- */

export interface TileProps extends Omit<PressableProps, "className" | "style" | "title" | "children" | "href" | "onClick"> {
  /** Material Symbols name: the large icon that identifies the tile. */
  icon: string;
  /** Name of the place or tool. */
  title: string;
  /** One or two short lines: a count, a status, what is inside. */
  description?: string;
  /** Makes the tile a link. */
  href?: string;
  /** Called on a press. */
  onClick?: (event: React.MouseEvent<HTMLElement>) => void;
  /** Light-green ground, for the one tile that needs attention. */
  accent?: boolean;
}

/**
 * A shortcut to a place or a tool: a large icon with a title. It responds to its own width, not the screen: in a
 * narrow slot (two across on a phone, a small grid cell) the icon sits above the text; from container-narrow
 * (384px) up, in a list or a wide cell, it sits beside it.
 */
export const Tile = React.forwardRef<HTMLElement, TileProps>(function Tile({ icon, title, description, href, onClick, accent, ...rest }, ref) {
  const cls = cx(accent ? focusRingInset : focusRing, "adv:flex adv:h-full adv:w-full adv:cursor-pointer adv:flex-col adv:items-start adv:gap-6 adv:rounded-(--adv-shape-surface) adv:border adv:p-4 adv:text-left adv:no-underline",
    "adv:@narrow:flex-row adv:@narrow:items-center adv:@narrow:gap-4",
    accent ? cx(groundMarked, "adv:border-transparent") : "adv:border-edge adv:bg-panel adv:text-ink adv:shadow-(--adv-shadow-panel) adv:hover:border-ink");
  const body = (
    <>
      <span className="adv:flex adv:flex-none"><Icon name={icon} size={24} /></span>
      <span className="adv:flex adv:max-w-full adv:min-w-0 adv:flex-col adv:gap-1">
        <span className={cx(longWords, "adv:type-headline-xs")}>{title}</span>
        {description && <span className={cx(text.muted, "adv:type-body-sm")}>{keepDates(description)}</span>}
      </span>
    </>
  );
  return (
    <div className="adv:@container adv:w-full adv:min-w-0">
      <Pressable {...own(rest)} ref={ref} href={href} onClick={onClick} className={cls}>{body}</Pressable>
    </div>
  );
});
