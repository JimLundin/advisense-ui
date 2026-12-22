import * as React from "react";
import { Progress as BaseProgress } from "@base-ui/react/progress";
import { Meter as BaseMeter } from "@base-ui/react/meter";
import { cx, type Locked, own } from "../recipes";
import { useStrings } from "../provider";

/* ---------- Progress and Meter ---------- */

/** Track and bar shared by Progress and Meter: thin, square, ink on subtle. */
const barTrack = "adv:h-1.5 adv:w-full adv:overflow-hidden adv:bg-track";
const barFill = "adv:block adv:h-full adv:bg-ink adv:fc-mark adv:transition-[width] adv:duration-(--adv-duration-slow) adv:motion-reduce:transition-none";
const barHead = "adv:flex adv:justify-between adv:gap-4 adv:type-label adv:text-ink";

export interface ProgressProps extends Locked<BaseProgress.Root.Props> {
  /** What is in progress, shown above the bar. */
  label: string;
  /** Shows the formatted value on the right of the label. */
  showValue?: boolean;
}

/** Task progress (0–100), written in the provider's `locale`. Pass `value={null}` for indeterminate. */
export function Progress({ label, showValue = true, ...rest }: ProgressProps) {
  const t = useStrings();
  return (
    <BaseProgress.Root locale={t.locale} className="adv:flex adv:w-full adv:flex-col adv:gap-1.5" {...own(rest)}>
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
  /** What is measured, shown above the bar. */
  label: string;
  /** Shows the value at the right. */
  showValue?: boolean;
}

/** A measured amount within a range (scores, utilisation). Looks like Progress; announced as a meter. The value is written in the provider's `locale`. */
export function Meter({ label, showValue = true, ...rest }: MeterProps) {
  const t = useStrings();
  return (
    <BaseMeter.Root locale={t.locale} className="adv:flex adv:w-full adv:flex-col adv:gap-1.5" {...own(rest)}>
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

