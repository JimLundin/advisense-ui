import * as React from "react";
import { Accordion as BaseAccordion } from "@base-ui/react/accordion";
import { Collapsible as BaseCollapsible } from "@base-ui/react/collapsible";
import { ScrollArea as BaseScrollArea } from "@base-ui/react/scroll-area";
import { Separator as BaseSeparator } from "@base-ui/react/separator";
import { Progress as BaseProgress } from "@base-ui/react/progress";
import { Meter as BaseMeter } from "@base-ui/react/meter";
import { Avatar as BaseAvatar } from "@base-ui/react/avatar";
import { cx, focusRing, motion, text, ground, type Locked, own } from "../recipes";
import { Icon } from "./Icon";

/** Height transition shared by Accordion and Collapsible panels (Base UI measures the height). */
const panelMotion = cx(
  "adv:overflow-hidden adv:transition-[height] adv:duration-200 adv:ease-out adv:motion-reduce:transition-none",
  "adv:data-starting-style:h-0 adv:data-ending-style:h-0 adv:[&[hidden]:not([hidden='until-found'])]:hidden",
);

/* ---------- Accordion ---------- */

/** Stacked sections that open one at a time (or several, with `multiple`). Hairline rules between rows. */
export function Accordion(props: Locked<BaseAccordion.Root.Props>) {
  return <BaseAccordion.Root className="adv:flex adv:w-full adv:flex-col adv:border-t adv:border-hairline" {...own(props)} />;
}

export function AccordionItem(props: Locked<BaseAccordion.Item.Props>) {
  return <BaseAccordion.Item className="adv:border-b adv:border-hairline" {...own(props)} />;
}

/** The row heading. Renders an h3 with the toggle button inside. */
export function AccordionTrigger({ children, ...rest }: Locked<BaseAccordion.Trigger.Props>) {
  return (
    <BaseAccordion.Header className="adv:m-0">
      <BaseAccordion.Trigger className={cx(focusRing, motion,
        "adv:group adv:flex adv:w-full adv:cursor-pointer adv:items-center adv:justify-between adv:gap-4 adv:px-0 adv:py-4 adv:text-left adv:type-headline-xs adv:text-ink adv:hover:text-ink-muted adv:data-disabled:cursor-not-allowed adv:data-disabled:text-ink-muted")} {...own(rest)}>
        {children}
        <span className="adv:flex adv:flex-none adv:transition-transform adv:duration-200 adv:group-data-panel-open:rotate-45 adv:motion-reduce:transition-none"><Icon name="add" /></span>
      </BaseAccordion.Trigger>
    </BaseAccordion.Header>
  );
}

export function AccordionContent({ children, ...rest }: Locked<BaseAccordion.Panel.Props>) {
  return (
    <BaseAccordion.Panel className={cx(panelMotion, "adv:h-(--accordion-panel-height)")} {...own(rest)}>
      <div className="adv:pb-5 adv:type-body-ui adv:text-ink">{children}</div>
    </BaseAccordion.Panel>
  );
}

/* ---------- Collapsible ---------- */

export const Collapsible = BaseCollapsible.Root as React.ComponentType<Locked<BaseCollapsible.Root.Props>>;

/** Text trigger with a chevron that turns when open. Pass `render={<Button …/>}` for a button trigger. */
export function CollapsibleTrigger({ children, render, ...rest }: Locked<BaseCollapsible.Trigger.Props>) {
  if (render) return <BaseCollapsible.Trigger render={render} {...own(rest)}>{children}</BaseCollapsible.Trigger>;
  return (
    <BaseCollapsible.Trigger className={cx(focusRing, text.action, "adv:group adv:inline-flex adv:cursor-pointer adv:items-center adv:gap-1 adv:text-ink")} {...own(rest)}>
      <span className="adv:flex adv:transition-transform adv:duration-150 adv:group-data-panel-open:rotate-90 adv:motion-reduce:transition-none"><Icon name="chevron_right" /></span>
      {children}
    </BaseCollapsible.Trigger>
  );
}

export function CollapsibleContent(props: Locked<BaseCollapsible.Panel.Props>) {
  return <BaseCollapsible.Panel className={cx(panelMotion, "adv:h-(--collapsible-panel-height)")} {...own(props)} />;
}

/* ---------- Scroll area ---------- */

export interface ScrollAreaProps extends Locked<BaseScrollArea.Root.Props> {
  /** Max height of the scrolling box, e.g. 320 (px). Without it the area fills its parent. */
  maxHeight?: number;
}

/** Scroll container with a thin ink scrollbar that appears on hover and while scrolling. */
export function ScrollArea({ maxHeight, children, ...rest }: ScrollAreaProps) {
  return (
    <BaseScrollArea.Root className="adv:relative adv:flex adv:min-h-0 adv:w-full adv:flex-col" {...own(rest)}>
      <BaseScrollArea.Viewport className={cx(focusRing, "adv:min-h-0 adv:flex-1 adv:overscroll-contain")} style={maxHeight ? { maxHeight } : undefined}>
        <BaseScrollArea.Content>{children}</BaseScrollArea.Content>
      </BaseScrollArea.Viewport>
      {(["vertical", "horizontal"] as const).map((o) => (
        <BaseScrollArea.Scrollbar key={o} orientation={o}
          className="adv:flex adv:p-0.5 adv:opacity-0 adv:transition-opacity adv:duration-150 adv:data-hovering:opacity-100 adv:data-scrolling:opacity-100 adv:data-[orientation=vertical]:w-2 adv:data-[orientation=horizontal]:h-2 adv:motion-reduce:transition-none">
          <BaseScrollArea.Thumb className="adv:w-full adv:rounded-pill adv:bg-ink-muted adv:fc-mark" />
        </BaseScrollArea.Scrollbar>
      ))}
    </BaseScrollArea.Root>
  );
}

/* ---------- Separator ---------- */

/** Hairline rule between groups of content. Vertical in toolbars. */
export function Separator(props: Locked<BaseSeparator.Props>) {
  return <BaseSeparator className="adv:shrink-0 adv:bg-hairline adv:data-[orientation=horizontal]:h-px adv:data-[orientation=horizontal]:w-full adv:data-[orientation=vertical]:w-px adv:data-[orientation=vertical]:self-stretch" {...own(props)} />;
}

/* ---------- Progress and Meter ---------- */

/** Track and bar shared by Progress and Meter: thin, square, ink on subtle. */
const barTrack = "adv:h-1.5 adv:w-full adv:overflow-hidden adv:bg-track";
const barFill = "adv:block adv:h-full adv:bg-ink adv:fc-mark adv:transition-[width] adv:duration-300 adv:motion-reduce:transition-none";
const barHead = "adv:flex adv:justify-between adv:gap-4 adv:type-label adv:text-ink";

export interface ProgressProps extends Locked<BaseProgress.Root.Props> {
  label: string;
  /** Shows the formatted value on the right of the label. */
  showValue?: boolean;
}

/** Task progress (0–100). Pass `value={null}` for indeterminate. */
export function Progress({ label, showValue = true, ...rest }: ProgressProps) {
  return (
    <BaseProgress.Root className="adv:flex adv:flex-col adv:gap-1.5" {...own(rest)}>
      <div className={barHead}>
        <BaseProgress.Label>{label}</BaseProgress.Label>
        {showValue && <BaseProgress.Value />}
      </div>
      <BaseProgress.Track className={barTrack}>
        <BaseProgress.Indicator className={cx(barFill, "adv:data-indeterminate:w-1/3 adv:data-indeterminate:animate-[adv-indeterminate_1.2s_ease-in-out_infinite] adv:motion-reduce:data-indeterminate:w-full adv:motion-reduce:data-indeterminate:animate-pulse")} />
      </BaseProgress.Track>
    </BaseProgress.Root>
  );
}

export interface MeterProps extends Locked<BaseMeter.Root.Props> {
  label: string;
  showValue?: boolean;
}

/** A measured amount within a range (scores, utilisation). Looks like Progress; announced as a meter. */
export function Meter({ label, showValue = true, ...rest }: MeterProps) {
  return (
    <BaseMeter.Root className="adv:flex adv:flex-col adv:gap-1.5" {...own(rest)}>
      <div className={barHead}>
        <BaseMeter.Label>{label}</BaseMeter.Label>
        {showValue && <BaseMeter.Value />}
      </div>
      <BaseMeter.Track className={barTrack}>
        <BaseMeter.Indicator className={barFill} />
      </BaseMeter.Track>
    </BaseMeter.Root>
  );
}

/* ---------- Avatar ---------- */

export interface AvatarProps {
  name: string;
  /** Portrait URL. Shown in black and white; initials show while it loads or if it fails. */
  src?: string;
  size?: "sm" | "md" | "lg";
}
const avatarSize = { sm: "adv:size-7", md: "adv:size-10", lg: "adv:size-16" } as const;

/** Round portrait for experts and authors; initials on light-blue when there is no photo. */
export function Avatar({ name, src, size = "md" }: AvatarProps) {
  const initials = name.split(/\s+/).map((p) => p[0]).slice(0, 2).join("").toUpperCase();
  return (
    <BaseAvatar.Root aria-label={name} role="img"
      className={cx("adv:inline-grid adv:flex-none adv:select-none adv:place-items-center adv:overflow-hidden adv:rounded-full adv:align-middle", ground.blue, text.fieldLabel, avatarSize[size])}>
      {src && <BaseAvatar.Image src={src} alt="" className="adv:size-full adv:object-cover adv:grayscale" />}
      <BaseAvatar.Fallback>{initials}</BaseAvatar.Fallback>
    </BaseAvatar.Root>
  );
}

/** Overlapping avatars (a team, the authors of a report). */
export function AvatarGroup({ children }: { children: React.ReactNode }) {
  return <div className="adv:flex adv:-space-x-2 adv:*:ring-2 adv:*:ring-surface">{children}</div>;
}

/* ---------- Small pieces ---------- */

/** Loading placeholder in the shape of the content it stands for. */
export function Skeleton({ shape = "line", width }: { shape?: "line" | "block" | "circle"; width?: number | string }) {
  const s = { line: "adv:h-4", block: "adv:h-24", circle: "adv:size-10 adv:rounded-full" }[shape];
  return <span aria-hidden className={cx("adv:block adv:animate-pulse adv:bg-surface-subtle adv:motion-reduce:animate-none", s)} style={width != null ? { width } : undefined} />;
}

/** Busy indicator for work that has no measurable progress. */
export function Spinner({ label = "Loading", size = 20 }: { label?: string; size?: 16 | 20 | 24 }) {
  return (
    <span role="status" aria-label={label} className="adv:inline-flex adv:animate-spin adv:text-current adv:motion-reduce:animate-none">
      <Icon name="progress_activity" size={size} />
    </span>
  );
}

/** A key or shortcut, set in mono on a hairline box. */
export function Kbd({ children }: { children: string }) {
  return <kbd className="adv:inline-flex adv:h-5 adv:min-w-5 adv:items-center adv:justify-center adv:border adv:border-hairline adv:bg-surface-subtle adv:px-1 adv:type-label adv:text-ink">{children}</kbd>;
}

export interface EmptyProps {
  /** Material Symbol name shown above the title. */
  icon?: string;
  title: string;
  description?: string;
  /** Usually one Button. */
  action?: React.ReactNode;
}

/** Empty state for lists, tables and search results with nothing to show. */
export function Empty({ icon, title, description, action }: EmptyProps) {
  return (
    <div className="adv:flex adv:flex-col adv:items-center adv:gap-3 adv:border adv:border-dashed adv:border-hairline adv:px-6 adv:py-12 adv:text-center">
      {icon && <span className="adv:grid adv:size-12 adv:place-items-center adv:rounded-full adv:bg-surface-subtle adv:text-ink"><Icon name={icon} size={24} /></span>}
      <p className="adv:m-0 adv:type-headline-xs adv:text-ink">{title}</p>
      {description && <p className={cx(text.muted, "adv:m-0 adv:max-w-100 adv:type-body-sm")}>{description}</p>}
      {action && <div className="adv:mt-2">{action}</div>}
    </div>
  );
}
