import * as React from "react";
import { cx, focusRing, ground, text, type Locked } from "../recipes";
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
  excerpt?: string;
  tags?: string[];
  /** Mono line at the bottom: date, author or reading time. */
  meta?: string;
}

/** Insight or article teaser: image, eyebrow, Playfair title, tags and a two-line excerpt. */
export function Card({ variant = "article", href, image, imageAlt = "", eyebrow, title, excerpt, tags, meta, ...rest }: CardProps) {
  const accent = variant === "accent";
  const titleNode = href ? (
    <a href={href} className={cx("adv:text-current adv:no-underline adv:after:absolute adv:after:inset-0 adv:group-hover:underline adv:group-hover:underline-offset-4 adv:group-hover:decoration-1", focusRing)}>{title}</a>
  ) : title;
  return (
    <article className={cx("adv:group adv:relative adv:flex adv:min-w-0 adv:flex-col adv:gap-3", accent ? cx(ground.green, "adv:p-6") : "adv:text-ink")} {...rest}>
      {image && !accent && (
        <div className="adv:aspect-4/3 adv:overflow-hidden adv:bg-surface-subtle">
          <img src={image} alt={imageAlt} className="adv:size-full adv:object-cover adv:transition-transform adv:duration-300 adv:group-hover:scale-103 adv:motion-reduce:transition-none" />
        </div>
      )}
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <Heading as="h3" size="xs">{titleNode}</Heading>
      {tags && tags.length > 0 && (
        <div className="adv:relative adv:z-1 adv:flex adv:flex-wrap adv:gap-1.5">{tags.map((t) => <Tag key={t}>{t}</Tag>)}</div>
      )}
      {excerpt && <p className={cx("adv:m-0 adv:line-clamp-2 adv:type-body-sm", text.muted)}>{excerpt}</p>}
      {meta && <span className={text.meta}>{meta}</span>}
    </article>
  );
}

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

/** Key figure: mono label, large Playfair number, optional change and note. */
export function Stat({ label, value, delta, trend, note, accent, ...rest }: StatProps) {
  return (
    <div className={cx("adv:flex adv:min-w-0 adv:flex-col adv:gap-2", accent ? cx(ground.green, "adv:p-6") : "adv:border-t adv:border-ink adv:py-6 adv:text-ink")} {...rest}>
      <Eyebrow>{label}</Eyebrow>
      <span className="adv:type-headline-lg">{value}</span>
      {delta && (
        <span className={cx(text.fieldLabel, "adv:inline-flex adv:items-center adv:gap-1")}>
          {trend && <Icon name={trend === "up" ? "arrow_upward" : "arrow_downward"} size={16} />}
          {delta}
        </span>
      )}
      {note && <p className={text.help}>{note}</p>}
    </div>
  );
}
