import * as React from "react";
import { cx, text, innerRhythm, actionRow, quietEnd, inLine } from "../../recipes";
import { own, type Locked } from "../../lock";
import { datesIn } from "../../content";
import { EdgeRowsContext } from "../../contexts";
import { Heading } from "./Typography";

/* ---------- Section ---------- */

export interface SectionProps extends Locked<Omit<React.HTMLAttributes<HTMLElement>, "title">> {
  /** Name of the section. */
  title: React.ReactNode;
  /** One line under the title. */
  description?: React.ReactNode;
  /** Actions for the whole section, beside the title: small Buttons. */
  actions?: React.ReactNode;
  /** The title's heading element. Default "h2": a section directly under the page title. The look does not change. */
  titleAs?: "h2" | "h3" | "h4";
  /** "outline" (default) draws a thin box around the section; "none" leaves it open, for content that needs the full width, like a table. */
  surface?: "outline" | "none";
  children?: React.ReactNode;
}

/**
 * A titled part of a page, holding any content: form fields, a list, a chart, a table. Sections stack in a Page or in
 * Columns, which space them. The padding follows the section's own width. It is found by its heading and is not a
 * landmark: a page of named regions is noise, and their names clash with the navigation's.
 */
export function Section({ title, description, actions, titleAs = "h2", surface = "outline", children, ...rest }: SectionProps) {
  return (
    <section className="adv:@container/section adv:w-full adv:min-w-0 adv:type-body-ui adv:text-ink" {...own(rest)}>
      <div className={cx(innerRhythm, surface === "outline" && "adv:border adv:border-edge adv:border-t-(--adv-panel-top) adv:rounded-(--adv-shape-surface) adv:bg-panel adv:shadow-(--adv-shadow-panel) adv:[--adv-gutter-left:var(--adv-space-2)] adv:[--adv-gutter-right:var(--adv-space-2)] adv:@medium/section:[--adv-gutter-left:var(--adv-space-3)] adv:@medium/section:[--adv-gutter-right:var(--adv-space-3)] adv:p-(--adv-gutter-left)")}>
        <header className={cx("adv:flex adv:flex-wrap adv:items-center adv:justify-between adv:gap-x-4 adv:gap-y-3", surface === "none" && "adv:border-b adv:border-rule adv:pb-3")}>
          <div className="adv:flex adv:min-w-0 adv:flex-[1_1_8rem] adv:flex-col adv:gap-1">
            <Heading as={titleAs} size="xs">{title}</Heading>
            {description && <p className={cx(text.muted, "adv:m-0 adv:max-w-180 adv:type-body-sm")}>{datesIn(description)}</p>}
          </div>
          {actions && <div className={cx(actionRow, quietEnd, inLine)}>{actions}</div>}
        </header>
        <EdgeRowsContext.Provider value={false}>{children}</EdgeRowsContext.Provider>
      </div>
    </section>
  );
}
