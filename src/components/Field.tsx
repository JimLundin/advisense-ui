import * as React from "react";
import { Field as BaseField } from "@base-ui/react/field";
import { Fieldset as BaseFieldset } from "@base-ui/react/fieldset";
import { Form as BaseForm } from "@base-ui/react/form";
import {
  cx, type Locked, text, own } from "../recipes";
import { useStrings } from "../provider";
import { Icon } from "./Icon";


/* ---------- Form and Field: layout + validation ---------- */

/** Form with Base UI validation: fields validate on submit, then live; `errors` shows server errors by field name. */
export function Form(props: Locked<React.ComponentProps<typeof BaseForm>>) {
  return <BaseForm className="adv:flex adv:flex-col adv:gap-6" {...own(props)} />;
}

export interface FieldProps extends Locked<BaseField.Root.Props> {
  /** Visible label in sentence case. Required: a placeholder is not a label. */
  label: string;
  /** Help text under the control. */
  description?: string;
  /** Error message to show now (e.g. from the server). Validation messages from `validate` or native constraints show automatically. */
  error?: string;
  /** Adds "(optional)" to the label. Mark the optional fields, not the required ones. */
  optional?: boolean;
  children: React.ReactNode;
}

/** The one layout every form control uses: mono label, control, help text, error. Wraps Input, Textarea, Select, NumberField, InputOTP, Slider… */
export function Field({ label, description, error, optional, invalid, children, ...rest }: FieldProps) {
  const t = useStrings();
  return (
    <BaseField.Root className="adv:flex adv:min-w-0 adv:flex-col adv:gap-1.5" invalid={invalid ?? (error ? true : undefined)} {...own(rest)}>
      <BaseField.Label className={text.fieldLabel}>
        {label}
        {optional && <span className={cx("adv:font-normal", text.muted)}> {t.optional}</span>}
      </BaseField.Label>
      {children}
      {description && <BaseField.Description className={text.help}>{description}</BaseField.Description>}
      <BaseField.Error className={cx(text.error, "adv:flex adv:items-center adv:gap-1.5")} match={error ? true : undefined}>
        <Icon name="error" size={16} />
        {error}
      </BaseField.Error>
    </BaseField.Root>
  );
}

/** A label for a control outside Field. */
export function Label(props: Locked<React.LabelHTMLAttributes<HTMLLabelElement>>) {
  return <label className={text.fieldLabel} {...own(props)} />;
}


export interface FieldsetProps extends Locked<BaseFieldset.Root.Props> {
  legend: string;
  description?: string;
}
/** A titled group of related controls: a CheckboxGroup, a RadioGroup, or several Fields. */
export function Fieldset({ legend, description, children, ...rest }: FieldsetProps) {
  return (
    <BaseFieldset.Root className="adv:m-0 adv:flex adv:flex-col adv:gap-2 adv:border-0 adv:p-0" {...own(rest)}>
      <BaseFieldset.Legend className={cx(text.fieldLabel, "adv:mb-1 adv:p-0")}>{legend}</BaseFieldset.Legend>
      {description && <p className={cx(text.help, "adv:-mt-1")}>{description}</p>}
      {children}
    </BaseFieldset.Root>
  );
}

