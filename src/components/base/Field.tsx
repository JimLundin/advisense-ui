import * as React from "react";
import { Field as BaseField } from "@base-ui/react/field";
import { Fieldset as BaseFieldset } from "@base-ui/react/fieldset";
import { cx, text } from "../../recipes";
import { own, type Locked } from "../../lock";
import { InFieldContext } from "../../contexts";
import { FillPlaceContext, useFilled, type FillPlace } from "../../filling";
import { useStrings } from "../../provider";
import { Icon } from "./Icon";
import { FilledMark } from "./Marks";

/* ---------- Field: layout + validation ---------- */

export interface FieldProps extends Locked<BaseField.Root.Props> {
  /** Visible label in sentence case. Required: a placeholder is not a label. */
  label: string;
  /** Help text under the control. */
  description?: string;
  /** Error message to show now (e.g. from the server). Validation messages from `validate` or native constraints show automatically. */
  error?: string;
  /** Adds "(optional)" to the label. Mark the optional fields, not the required ones. */
  optional?: boolean;
  /** Keeps it from the AI that fills in forms (`onFill`): its value is not sent, and only the person changes it. */
  hideFill?: boolean;
  children: React.ReactNode;
}

/** The one layout every form control uses: mono label, control, help text, error. Wraps Input, Textarea, Select, NumberField, InputOTP, Slider… */
export function Field({ label, description, error, optional, hideFill, invalid, children, ...rest }: FieldProps) {
  const t = useStrings();
  const id = React.useId();
  const outer = React.useContext(FillPlaceContext);
  const { name, disabled } = rest;
  const place = React.useMemo<FillPlace>(() => ({ id, label, description, name, group: outer?.label, off: disabled || outer?.off, hide: hideFill || outer?.hide }), [id, label, description, name, outer, disabled, hideFill]);
  const filled = useFilled(id);
  return (
    <BaseField.Root data-adv-field="" className="adv:flex adv:min-w-0 adv:flex-col adv:gap-1.5" invalid={invalid ?? (error ? true : undefined)} {...own(rest)}>
      <BaseField.Label className={text.fieldLabel}>
        {label}
        {optional && <span className={cx("adv:font-normal", text.muted)}> {t.optional}</span>}
        {filled && <FilledMark />}
      </BaseField.Label>
      <FillPlaceContext.Provider value={place}><InFieldContext.Provider value>{children}</InFieldContext.Provider></FillPlaceContext.Provider>
      {description && <BaseField.Description className={text.help}>{description}</BaseField.Description>}
      {/* The message is Base UI's (native constraint, `validate`, the Form's `errors`) unless `error` is given.
          The outer part has no margin of its own: it is where the message makes its room (useRooms).
          It goes through `render`: children here would replace the message instead of joining it. */}
      <BaseField.Error data-adv-room="" className="adv:min-w-0" match={error ? true : undefined}
        render={({ children: message, ...box }) => (
          <div {...box}>
            <div className={cx(text.error, "adv:flex adv:items-start adv:gap-1.5")}>
              <span className="adv:flex adv:h-lh adv:flex-none adv:items-center"><Icon name="error" size={16} /></span>
              <span className="adv:min-w-0">{error ?? message}</span>
            </div>
          </div>
        )} />
    </BaseField.Root>
  );
}

/** A label for a control outside Field. */
export function Label(props: Locked<React.LabelHTMLAttributes<HTMLLabelElement>>) {
  return <label className={text.fieldLabel} {...own(props)} />;
}

export interface FieldsetProps extends Locked<BaseFieldset.Root.Props> {
  /** Heading of the group, and its accessible name. */
  legend: string;
  /** Help text under the heading. */
  description?: string;
  /** Keeps everything in it from the AI that fills in forms (`onFill`): the values are not sent, and only the person changes them. */
  hideFill?: boolean;
}
/** A titled group of related controls: a CheckboxGroup, a RadioGroup, or several Fields, which it spaces. */
export function Fieldset({ legend, description, hideFill, children, ...rest }: FieldsetProps) {
  const id = React.useId();
  const outer = React.useContext(FillPlaceContext);
  const { disabled } = rest;
  const place = React.useMemo<FillPlace>(() => ({ id, label: legend, description, group: outer?.label, off: disabled || outer?.off, hide: hideFill || outer?.hide }), [id, legend, description, outer, disabled, hideFill]);
  const filled = useFilled(id);
  return (
    <BaseFieldset.Root className="adv:m-0 adv:flex adv:min-w-0 adv:flex-col adv:gap-2 adv:border-0 adv:p-0" {...own(rest)}>
      <BaseFieldset.Legend className={cx(text.fieldLabel, "adv:mb-1 adv:p-0")}>{legend}{filled && <FilledMark />}</BaseFieldset.Legend>
      {description && <p className={cx(text.help, "adv:-mt-1")}>{description}</p>}
      {/* Fields stand as far apart as in a Section; options (checkboxes, radios) stay close. */}
      <div className="adv:flex adv:flex-col adv:gap-2 adv:has-[[data-adv-field]]:gap-(--adv-rhythm-box)"><FillPlaceContext.Provider value={place}>{children}</FillPlaceContext.Provider></div>
    </BaseFieldset.Root>
  );
}
