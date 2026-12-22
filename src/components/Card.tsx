import * as React from "react";
import { cx, longWords, keepDates, focusRing, focusRingInset, ground, text, type Locked, own } from "../recipes";
import { useFitText } from "../hooks";
import { Anchor, Pressable, type PressableProps } from "../provider";
import { Eyebrow, Heading } from "./Typography";
import { Tag } from "./Tag";
import { Icon } from "./Icon";

export interface CardProps extends Locked<React.HTMLAttributes<HTMLElement>> {
  /** "article" (default): image above, no frame, for insights and news. "accent": light-green block for a highlighted item. */
  variant?: "article" | "accent";
  /** Link target; the whole card becomes the link. */
  href?: string;
  image?: string;
  imageAlt?: string;
  eyebrow?: string;
  title: string;
  /** Heading level of the title, so the page outline stays in order: 2 directly under the page title, 3 (default) inside a titled section. The look does not change. */
  headingLevel?: 2 | 3 | 4;
  excerpt?: string;
  tags?: string[];
  /** Mono line at the bottom: date, author or reading time. */
  meta?: string;
}

/** Insight or article teaser: image, eyebrow, Playfair title, tags and a two-line excerpt. */
export const Card = React.forwardRef<HTMLElement, CardProps>(function Card({ variant = "article", href, image, imageAlt = "", eyebrow, title, headingLevel = 3, excerpt, tags, meta, ...rest }, ref) {
  const accent = variant === "accent";
  const titleNode = href ? (
    <Anchor href={href} className={cx("adv:text-current adv:no-underline adv:after:absolute adv:after:inset-0 adv:group-hover:underline adv:group-hover:underline-offset-4 adv:group-hover:decoration-1", focusRing)}>{title}</Anchor>
  ) : title;
  return (
    <article ref={ref} className={cx("adv:group adv:relative adv:flex adv:min-w-0 adv:flex-col adv:gap-3", accent ? cx(ground.green, "adv:p-6") : "adv:text-ink")} {...own(rest)}>
      {image && !accent && (
        <div className="adv:aspect-4/3 adv:overflow-hidden adv:bg-surface-subtle">
          <img src={image} alt={imageAlt} className="adv:size-full adv:object-cover adv:transition-transform adv:duration-(--adv-duration-slow) adv:group-hover:scale-103 adv:motion-reduce:transition-none" />
        </div>
      )}
      {eyebrow && <p className={accent ? text.eyebrow : text.eyebrowMuted}>{eyebrow}</p>}
      <Heading as={`h${headingLevel}`} size="xs">{titleNode}</Heading>
      {tags && tags.length > 0 && (
        <div className="adv:flex adv:flex-wrap adv:gap-1.5">{tags.map((t) => <Tag key={t}>{t}</Tag>)}</div>
      )}
      {excerpt && <p className={cx("adv:m-0 adv:line-clamp-2 adv:type-body-sm", text.muted)}>{excerpt}</p>}
      {meta && <span className={text.meta}>{keepDates(meta)}</span>}
    </article>
  );
});

export interface StatProps extends Locked<React.HTMLAttributes<HTMLDivElement>> {
  label: string;
  value: string;
  /** Change against the previous period, e.g. "+12% vs Q2". Shown in ink: whether a rise is good depends on the metric, so it is not colour-coded. */
  delta?: string;
  /** Adds an up or down arrow. */
  trend?: "up" | "down";
  note?: string;
  /** Light-green block instead of the black top rule, for the one key figure. */
  accent?: boolean;
}

/** Key figure: mono label, large Playfair number, optional change and note. A long value breaks between words and gets smaller before it breaks inside one. */
export const Stat = React.forwardRef<HTMLDivElement, StatProps>(function Stat({ label, value, delta, trend, note, accent, ...rest }, ref) {
  const fitted = useFitText<HTMLSpanElement>(value);
  return (
    <div ref={ref} className={cx("adv:flex adv:min-w-0 adv:flex-col adv:gap-2", accent ? cx(ground.green, "adv:border-t adv:border-ink adv:p-4") : "adv:border-t adv:border-ink adv:py-4 adv:text-ink")} {...own(rest)}>
      <Eyebrow>{label}</Eyebrow>
      <span className="adv:type-headline-lg"><span ref={fitted} className="adv:block adv:max-w-full adv:text-[length:calc(1em*var(--adv-fit,1))] adv:leading-[1.1] adv:wrap-anywhere">{keepDates(value)}</span></span>
      {delta && (
        <span className={cx(text.fieldLabel, "adv:inline-flex adv:items-center adv:gap-1")}>
          {trend && <Icon name={trend === "up" ? "arrow_upward" : "arrow_downward"} size={16} />}
          {delta}
        </span>
      )}
      {note && <p className={text.help}>{note}</p>}
    </div>
  );
});

/* ---------- Tile ---------- */

export interface TileProps extends Omit<PressableProps, "className" | "style" | "title" | "children" | "href" | "onClick"> {
  /** Material Symbols name: the large icon that identifies the tile. */
  icon: string;
  title: string;
  /** One or two short lines: a count, a status, what is inside. */
  description?: string;
  href?: string;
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
  const cls = cx(accent ? focusRingInset : focusRing, "adv:flex adv:h-full adv:w-full adv:cursor-pointer adv:flex-col adv:items-start adv:gap-6 adv:border adv:p-4 adv:text-left adv:no-underline",
    "adv:@narrow:flex-row adv:@narrow:items-center adv:@narrow:gap-4",
    accent ? cx(ground.green, "adv:border-transparent") : "adv:border-hairline adv:bg-surface adv:text-ink adv:hover:border-ink");
  const body = (
    <>
      <span className="adv:flex adv:flex-none"><Icon name={icon} size={24} /></span>
      <span className="adv:flex adv:max-w-full adv:min-w-0 adv:flex-col adv:gap-1">
        <span className={cx(longWords, "adv:type-headline-xs")}>{title}</span>
        {description && <span className={cx(text.muted, "adv:type-body-sm")}>{description}</span>}
      </span>
    </>
  );
  return (
    <div className="adv:@container adv:w-full adv:min-w-0">
      <Pressable {...own(rest)} ref={ref} href={href} onClick={onClick} className={cls}>{body}</Pressable>
    </div>
  );
});
