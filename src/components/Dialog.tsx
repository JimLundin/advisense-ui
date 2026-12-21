import * as React from "react";
import { cx, type Locked } from "../recipes";
import { Heading } from "./Typography";
import { Button } from "./Button";

export interface DialogProps extends Locked<React.HTMLAttributes<HTMLDivElement>> {
  open: boolean;
  onClose: () => void;
  title: string;
  children?: React.ReactNode;
  /** Footer buttons, primary last. */
  actions?: React.ReactNode;
}

/** Modal dialog: square, flat surface over a scrim. Escape and the close button call onClose; focus moves in and is restored. */
export function Dialog({ open, onClose, title, children, actions, ...rest }: DialogProps) {
  const id = React.useId();
  const box = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    box.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("keydown", onKey); prev?.focus?.(); };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="adv:fixed adv:inset-0 adv:z-1000 adv:grid adv:place-items-center adv:bg-scrim adv:p-6" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={box} role="dialog" aria-modal="true" aria-labelledby={id} tabIndex={-1}
        className={cx("adv:flex adv:w-full adv:max-w-130 adv:flex-col adv:bg-surface adv:text-ink adv:shadow-(--shadow-overlay) adv:outline-none",
          "adv:animate-[adv-dialog-in_180ms_ease-out] adv:motion-reduce:animate-none")} {...rest}>
        <div className="adv:flex adv:items-start adv:justify-between adv:gap-4 adv:px-6 adv:pt-6">
          <Heading as="h2" size="xs" id={id}>{title}</Heading>
          <span className="adv:-mt-1 adv:-mr-2"><Button variant="ghost" size="sm" icon="close" aria-label="Close" onClick={onClose} /></span>
        </div>
        <div className="adv:px-6 adv:py-4 adv:type-body-ui">{children}</div>
        {actions && <div className="adv:flex adv:justify-end adv:gap-2 adv:px-6 adv:pb-6">{actions}</div>}
      </div>
    </div>
  );
}

export interface ProgressProps {
  label: string;
  /** 0–100. */
  value: number;
  /** Shows the percentage on the right of the label. */
  showValue?: boolean;
}

/** Thin progress bar in ink with a mono label. */
export function Progress({ label, value, showValue = true }: ProgressProps) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div className="adv:flex adv:flex-col adv:gap-1.5">
      <div className="adv:flex adv:justify-between adv:type-label adv:text-ink"><span>{label}</span>{showValue && <span>{Math.round(v)}%</span>}</div>
      <div role="progressbar" aria-label={label} aria-valuenow={v} aria-valuemin={0} aria-valuemax={100} className="adv:h-1.5 adv:overflow-hidden adv:bg-surface-subtle">
        <div className="adv:h-full adv:bg-ink adv:transition-[width] adv:duration-300 adv:motion-reduce:transition-none" style={{ width: `${v}%` }} />
      </div>
    </div>
  );
}
