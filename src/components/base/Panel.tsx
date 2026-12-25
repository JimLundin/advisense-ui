import * as React from "react";
import { cx, longWords, ground, text, slot, bandGutter, actionRow } from "../../recipes";
import { own, type Locked } from "../../lock";
import { keepDates } from "../../content";
import { Eyebrow, Heading } from "./Typography";

export type PanelGround = "green" | "blue" | "white";

export interface InfoPanelProps extends Locked<Omit<React.HTMLAttributes<HTMLElement>, "title">> {
  /** green or blue over black-and-white photography; white over colour photography. */
  ground?: PanelGround;
  /** Small label above the title. */
  eyebrow?: string;
  /** Headline; may contain one <em> word. */
  title: React.ReactNode;
  /** The title's heading element, so the page outline stays in order. Default "h2". The look does not change. */
  titleAs?: "h1" | "h2" | "h3";
  /** Headline size: "lg" for heroes, "sm" (default) for panels in content. */
  titleSize?: "lg" | "sm";
  /** Metadata line under the rule: "Advisense / Newsletter · 2027 / 01 / 28". */
  meta?: string | string[];
  /** Actions, usually one primary and one secondary Button. */
  actions?: React.ReactNode;
  children?: React.ReactNode;
}

/** The headline of a hero panel grows with the slot: 33px on phones, 44px, then 64px. On the narrowest ones it is a little smaller, so that a long word stays whole. */
function HeroTitle({ as: Tag, children }: { as: "h1" | "h2" | "h3"; children: React.ReactNode }) {
  return <Tag className={cx(longWords, "adv:m-0 adv:type-headline adv:@max-narrow/slot:text-[length:calc(min(33.33px,9.7cqi)*var(--adv-text-scale))] adv:text-ink adv:@medium/slot:type-headline-lg adv:@large/slot:type-display adv:short:type-headline adv:[&_em]:italic")}>{children}</Tag>;
}

/** The signature layout device: a solid, square panel holding headline, text and information, placed on photography. */
export function InfoPanel({ ground: g = "blue", eyebrow, title, titleAs = "h2", titleSize = "sm", meta, actions, children, ...rest }: InfoPanelProps) {
  return (
    <section className={cx("adv:flex adv:flex-col adv:gap-4 adv:rounded-(--adv-shape-surface) adv:p-6 adv:@medium/slot:p-10", titleSize === "lg" ? "adv:w-full adv:max-w-125 adv:@large/slot:max-w-170 adv:@large/slot:p-16 adv:short:p-6" : "adv:max-w-130", ground[g])} {...own(rest)}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      {titleSize === "lg" ? <HeroTitle as={titleAs}>{title}</HeroTitle> : <Heading as={titleAs} size={titleSize}>{title}</Heading>}
      {children && <div className={titleSize === "lg" ? "adv:type-body-ui adv:@medium/slot:type-body-lg adv:short:type-body-ui" : "adv:type-body-ui"}>{children}</div>}
      {meta && <div className="adv:mt-4 adv:border-t adv:border-current">{([] as string[]).concat(meta).map((m, i) => <p key={i} className={cx(text.fieldLabel, "adv:border-b adv:border-current adv:py-2")}>{keepDates(m)}</p>)}</div>}
      {actions && <div className={cx(actionRow, "adv:mt-2 adv:gap-3 adv:@medium/slot:mt-4 adv:short:mt-0")}>{actions}</div>}
    </section>
  );
}

export interface HeroProps extends Locked<React.HTMLAttributes<HTMLElement>> {
  /** Background photograph from the Advisense image library. */
  image: string;
  /** Set for black-and-white photography: the panel then defaults to light-blue; colour photos default to white. */
  monochrome?: boolean;
  /** The InfoPanel. Its ground follows the photo rule unless set. */
  panel: Omit<InfoPanelProps, "ground"> & { ground?: PanelGround };
}

/** A URL as a CSS url() value: quotes, backslashes and line breaks in it can't end the value early. */
const cssUrl = (url: string) => `url("${url.replace(/["\\\n\r]/g, (c) => encodeURIComponent(c))}")`;

/**
 * Full-width photograph with an InfoPanel at the lower left, as on the website. On phones the panel fills the width, so
 * the photo gets about half the height for itself, above the panel (guide, page 25). A Hero is a slot: its gutters follow
 * the width it was given, and line up with a Page of the same width.
 */
export function Hero({ image, monochrome = true, panel, ...rest }: HeroProps) {
  return (
    <header className={slot} {...own(rest)}>
      <div className={cx(bandGutter, "adv:relative adv:flex adv:min-h-120 adv:items-end adv:@medium/slot:min-h-140 adv:@large/slot:min-h-180 adv:bg-mid-grey adv:bg-cover adv:bg-center adv:pt-[max(var(--adv-space-5),55cqi)] adv:pb-6 adv:@medium/slot:py-12 adv:short:min-h-0 adv:short:py-4")} style={{ backgroundImage: cssUrl(image) }}>
        <InfoPanel titleAs="h1" titleSize="lg" ground={panel.ground ?? (monochrome ? "blue" : "white")} {...own(panel)} />
      </div>
    </header>
  );
}
