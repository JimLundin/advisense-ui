import * as React from "react";
import { Collapsible as BaseCollapsible } from "@base-ui/react/collapsible";
import { cx, foldTurn, text, innerRhythm, actionRow, quietEnd, inLine, focusRing, motion, panelMotion, touchTarget } from "../../recipes";
import { own, type Locked } from "../../lock";
import { datesIn } from "../../content";
import { EdgeRowsContext } from "../../contexts";
import { useReveal } from "../../focus";
import { Heading } from "./Typography";
import { Icon } from "./Icon";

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
  /** Folds to its title: "open" or "closed" is how it starts. For what is needed now and then: what was done, what is finished. */
  folds?: "open" | "closed";
  children?: React.ReactNode;
}

/** The part under the title of a section that folds. It stays mounted, so what was written in it is kept, and opens by itself for a search in the page or a field that needs attention. */
function Fold({ onReveal, children }: { onReveal: () => void; children: React.ReactNode }) {
  const ref = useReveal<HTMLDivElement>(onReveal);
  return <BaseCollapsible.Panel ref={ref} keepMounted className={cx(panelMotion, "adv:h-(--collapsible-panel-height)")}><div className={cx(innerRhythm, "adv:pt-(--adv-gutter-left)")}>{children}</div></BaseCollapsible.Panel>;
}

/**
 * A titled part of a page, holding any content: form fields, a list, a chart, a table. Sections stack in a Page or in
 * Columns, which space them. The padding follows the section's own width. It is found by its heading and is not a
 * landmark: a page of named regions is noise, and their names clash with the navigation's.
 */
export function Section({ title, description, actions, titleAs = "h2", surface = "outline", folds, children, ...rest }: SectionProps) {
  const [open, setOpen] = React.useState(folds !== "closed");
  const body = <EdgeRowsContext.Provider value={false}>{children}</EdgeRowsContext.Provider>;
  const drawn = (
    <section className="adv:@container/section adv:w-full adv:min-w-0 adv:type-body-ui adv:text-ink" {...own(rest)}>
      <div className={cx(!folds && innerRhythm, surface === "outline" && "adv:border adv:border-edge adv:border-t-(--adv-panel-top) adv:rounded-(--adv-shape-surface) adv:bg-panel adv:shadow-(--adv-shadow-panel) adv:[--adv-gutter-left:var(--adv-space-2)] adv:[--adv-gutter-right:var(--adv-space-2)] adv:@medium/section:[--adv-gutter-left:var(--adv-space-3)] adv:@medium/section:[--adv-gutter-right:var(--adv-space-3)] adv:p-(--adv-gutter-left)")}>
        <header className={cx("adv:flex adv:flex-wrap adv:items-center adv:justify-between adv:gap-x-4 adv:gap-y-3", surface === "none" && "adv:border-b adv:border-rule adv:pb-3")}>
          <div className="adv:flex adv:min-w-0 adv:flex-[1_1_8rem] adv:flex-col adv:gap-1">
            <Heading as={titleAs} size="xs">{folds ? (
              <BaseCollapsible.Trigger className={cx(focusRing, motion, touchTarget, "adv:group adv:-ml-1 adv:flex adv:max-w-full adv:cursor-pointer adv:items-center adv:gap-1 adv:rounded-(--adv-shape-mark) adv:bg-transparent adv:text-left adv:text-ink adv:hover:text-ink-muted")}>
                <span className={foldTurn}><Icon name="chevron_right" /></span>
                <span className="adv:min-w-0 adv:wrap-anywhere">{title}</span>
              </BaseCollapsible.Trigger>
            ) : title}</Heading>
            {description && <p className={cx(text.muted, "adv:m-0 adv:max-w-180 adv:type-body-sm")}>{datesIn(description)}</p>}
          </div>
          {actions && <div className={cx(actionRow, quietEnd, inLine)}>{actions}</div>}
        </header>
        {folds ? <Fold onReveal={() => setOpen(true)}>{body}</Fold> : body}
      </div>
    </section>
  );
  return folds ? <BaseCollapsible.Root open={open} onOpenChange={setOpen} render={drawn} /> : drawn;
}
