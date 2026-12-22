import * as React from "react";
import { cx, ground, text, slot, bandGutter, type Locked, own } from "../recipes";
import { Eyebrow, Heading, Rule } from "./Typography";

export type PanelGround = "green" | "blue" | "white";

export interface InfoPanelProps extends Locked<Omit<React.HTMLAttributes<HTMLElement>, "title">> {
  /** green or blue over black-and-white photography; white over colour photography. */
  ground?: PanelGround;
  eyebrow?: string;
  /** Headline; may contain one <em> word. */
  title: React.ReactNode;
  titleAs?: "h1" | "h2" | "h3";
  /** Headline size: "lg" for heroes, "sm" (default) for panels in content. */
  titleSize?: "lg" | "sm";
  /** Metadata line under the rule: "Advisense / Newsletter · 2027 / 01 / 28". */
  meta?: string;
  /** Actions, usually one primary and one secondary Button. */
  actions?: React.ReactNode;
  children?: React.ReactNode;
}

/** The signature layout device: a solid, square panel holding headline, text and information, placed on photography. */
export function InfoPanel({ ground: g = "blue", eyebrow, title, titleAs = "h2", titleSize = "sm", meta, actions, children, ...rest }: InfoPanelProps) {
  return (
    <section className={cx("adv:flex adv:max-w-120 adv:flex-col adv:gap-4 adv:p-6", ground[g])} {...own(rest)}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <Heading as={titleAs} size={titleSize}>{title}</Heading>
      {children && <div className="adv:type-body-sm">{children}</div>}
      {meta && (<><Rule strong /><span className={text.fieldLabel}>{meta}</span></>)}
      {actions && <div className="adv:flex adv:flex-wrap adv:gap-2">{actions}</div>}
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
 * Full-width photograph with an InfoPanel at the lower left, as on the website. A Hero is a slot: its gutters follow
 * the width it was given, and line up with a Page of the same width.
 */
export function Hero({ image, monochrome = true, panel, ...rest }: HeroProps) {
  return (
    <header className={slot} {...own(rest)}>
      <div className={cx(bandGutter, "adv:relative adv:flex adv:min-h-105 adv:items-end adv:bg-mid-grey adv:bg-cover adv:bg-center adv:py-6 adv:@medium/slot:py-12 adv:short:min-h-0")} style={{ backgroundImage: cssUrl(image) }}>
        <InfoPanel titleAs="h1" titleSize="lg" ground={panel.ground ?? (monochrome ? "blue" : "white")} {...own(panel)} />
      </div>
    </header>
  );
}
