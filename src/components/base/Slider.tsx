import * as React from "react";
import { flushSync } from "react-dom";
import { Slider as BaseSlider } from "@base-ui/react/slider";
import { cx, text, focusRingWithin } from "../../recipes";
import { own, type Locked } from "../../lock";
import { InFieldContext } from "../../contexts";
import { useStrings } from "../../provider";
import { numberFrom, typeInto, useFillable } from "../../filling";

export interface SliderProps extends Locked<BaseSlider.Root.Props> {
  /** Accessible name; shown above the track with the current value. Inside a Field, leave it out: the Field's label names the slider. */
  label?: string;
  /** Shows the value on the right of the label. Default true. */
  showValue?: boolean;
}
/** Pick a value or a range on a scale. The part up to the value is filled. */
export function Slider({ label, showValue = true, ...rest }: SliderProps) {
  const t = useStrings();
  const inField = React.useContext(InFieldContext);
  const values = Array.isArray(rest.value ?? rest.defaultValue) ? (rest.value ?? rest.defaultValue) as number[] : [0];
  const { min = 0, max = 100, name, disabled, onValueChange } = rest;
  const control = React.useRef<HTMLDivElement>(null);
  const thumbs = () => Array.from(control.current?.querySelectorAll<HTMLInputElement>("input[type=range]") ?? []);
  const { touched } = useFillable({
    type: values.length > 1 ? "range" : "number", name, label, min, max, off: disabled || values.length > 2,
    read: () => { const now = thumbs().map((input) => Number(input.value)); return now.length > 1 ? now : now[0]; },
    write: (answer) => {
      const inputs = thumbs(), numbers = (Array.isArray(answer) ? answer : [answer]).map((n) => numberFrom(n, min, max));
      if (numbers.length !== inputs.length || numbers.some((n) => n === undefined) || numbers.some((n, i) => i > 0 && n! < numbers[i - 1]!)) return false;
      /* One end can't pass the other: the one with room before it goes first. */
      const order = inputs.length > 1 && numbers[0]! > Number(inputs[1].value) ? [1, 0] : inputs.map((_, i) => i);
      for (const i of order) flushSync(() => typeInto(inputs[i], String(numbers[i])));
      return true;
    },
  });
  return (
    <BaseSlider.Root locale={t.locale} className="adv:flex adv:w-full adv:flex-col adv:gap-2" {...own(rest)} onValueChange={(value, details) => { touched(); onValueChange?.(value, details); }}>
      <div className="adv:flex adv:justify-between">
        {inField ? <span /> : <BaseSlider.Label className={text.fieldLabel}>{label}</BaseSlider.Label>}
        {showValue && <BaseSlider.Value className={text.fieldLabel} />}
      </div>
      {/* In a sheet that is swiped away sideways, a drag along the track belongs to the slider. */}
      <BaseSlider.Control ref={control} data-base-ui-swipe-ignore className="adv:flex adv:h-5 adv:pointer-coarse:h-(--adv-control-lg) adv:w-full adv:touch-none adv:items-center">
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
