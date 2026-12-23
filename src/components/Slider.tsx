import * as React from "react";
import { Slider as BaseSlider } from "@base-ui/react/slider";
import {
  cx, type Locked, text, own, focusRingWithin } from "../recipes";
import { InFieldContext } from "../hooks";
import { useStrings } from "../provider";


/* ---------- Slider, number field, one-time code ---------- */

export interface SliderProps extends Locked<BaseSlider.Root.Props> {
  /** Accessible name; shown above the track with the current value. Inside a Field, leave it out: the Field's label names the slider. */
  label?: string;
  /** Shows the value on the right of the label. Default true. */
  showValue?: boolean;
}
/** Pick a value or a range on a scale. Black track fill, square-cornered thumb in ink. */
export function Slider({ label, showValue = true, ...rest }: SliderProps) {
  const t = useStrings();
  const inField = React.useContext(InFieldContext);
  const values = Array.isArray(rest.value ?? rest.defaultValue) ? (rest.value ?? rest.defaultValue) as number[] : [0];
  return (
    <BaseSlider.Root locale={t.locale} className="adv:flex adv:w-full adv:flex-col adv:gap-2" {...own(rest)}>
      <div className="adv:flex adv:justify-between">
        {inField ? <span /> : <BaseSlider.Label className={text.fieldLabel}>{label}</BaseSlider.Label>}
        {showValue && <BaseSlider.Value className={text.fieldLabel} />}
      </div>
      {/* In a sheet that is swiped away sideways, a drag along the track belongs to the slider. */}
      <BaseSlider.Control data-base-ui-swipe-ignore className="adv:flex adv:h-5 adv:pointer-coarse:h-(--adv-control-lg) adv:w-full adv:touch-none adv:items-center">
        <BaseSlider.Track className="adv:relative adv:h-1 adv:w-full adv:bg-track">
          <BaseSlider.Indicator className="adv:bg-chosen adv:fc-mark" />
          {values.map((_, i) => (
            <BaseSlider.Thumb key={i} index={values.length > 1 ? i : undefined}
              className={cx("adv:size-4 adv:pointer-coarse:size-6 adv:rounded-full adv:border-2 adv:border-chosen adv:bg-surface", focusRingWithin)} />
          ))}
        </BaseSlider.Track>
      </BaseSlider.Control>
    </BaseSlider.Root>
  );
}

