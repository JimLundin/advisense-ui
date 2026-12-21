import * as React from "react";
import { cx, focusRing, motion, controlBox, controlHeight, disabled, text, type Locked } from "../recipes";
import { Icon } from "./Icon";

interface FieldOwnProps {
  /** Visible label in sentence case. Required: a placeholder is not a label. */
  label: string;
  /** Help text under the control. */
  hint?: string;
  /** Error message. Sets aria-invalid and replaces the hint. */
  error?: string;
  /** Adds "(optional)" to the label. Mark the optional fields, not the required ones. */
  optional?: boolean;
}

/** Label, control and message: the one layout every field uses. */
function Field({ id, label, hint, error, optional, children }: FieldOwnProps & { id: string; children: React.ReactNode }) {
  return (
    <div className="adv:flex adv:min-w-0 adv:flex-col adv:gap-1.5">
      <label htmlFor={id} className={text.fieldLabel}>
        {label}
        {optional && <span className={cx("adv:font-normal", text.muted)}> (optional)</span>}
      </label>
      {children}
      {error ? (
        <p id={`${id}-msg`} className={cx(text.error, "adv:flex adv:items-center adv:gap-1.5")}><Icon name="error" size={16} />{error}</p>
      ) : hint ? (
        <p id={`${id}-msg`} className={text.help}>{hint}</p>
      ) : null}
    </div>
  );
}

/** Shared wiring for every field: id, aria-invalid, aria-describedby. */
function useField(id: string | undefined, f: FieldOwnProps) {
  const auto = React.useId();
  const fid = id ?? auto;
  return {
    fid,
    aria: { "aria-invalid": f.error ? true : undefined, "aria-describedby": f.error || f.hint ? `${fid}-msg` : undefined } as const,
  };
}

export interface TextFieldProps extends FieldOwnProps, Locked<React.InputHTMLAttributes<HTMLInputElement>> {
  /** Material Symbols name inside the field on the left, e.g. "search". */
  icon?: string;
}

/** Single-line text input: square, control-md tall, mono label above. */
export const TextField = React.forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { label, hint, error, optional, icon, id, ...rest }, ref,
) {
  const { fid, aria } = useField(id, { label, hint, error });
  return (
    <Field id={fid} label={label} hint={hint} error={error} optional={optional}>
      <div className="adv:relative adv:flex adv:items-center adv:text-ink-muted">
        {icon && <span className="adv:pointer-events-none adv:absolute adv:left-3 adv:flex"><Icon name={icon} /></span>}
        <input ref={ref} id={fid} {...aria} className={cx(controlBox, controlHeight.md, icon && "adv:pl-10")} {...rest} />
      </div>
    </Field>
  );
});

export interface TextareaProps extends FieldOwnProps, Locked<React.TextareaHTMLAttributes<HTMLTextAreaElement>> {}

/** Multi-line text input; same box as TextField. */
export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, hint, error, optional, id, rows = 4, ...rest }, ref,
) {
  const { fid, aria } = useField(id, { label, hint, error });
  return (
    <Field id={fid} label={label} hint={hint} error={error} optional={optional}>
      <textarea ref={ref} id={fid} rows={rows} {...aria} className={cx(controlBox, "adv:resize-y adv:py-2.5")} {...rest} />
    </Field>
  );
});

export interface SelectProps extends FieldOwnProps, Locked<React.SelectHTMLAttributes<HTMLSelectElement>> {
  options: Array<{ value: string; label: string } | string>;
  /** First, empty option, e.g. "Choose a practice". */
  placeholder?: string;
}

/** Native select in the TextField box, with a chevron. */
export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, hint, error, optional, id, options, placeholder, ...rest }, ref,
) {
  const { fid, aria } = useField(id, { label, hint, error });
  return (
    <Field id={fid} label={label} hint={hint} error={error} optional={optional}>
      <div className="adv:relative adv:flex adv:items-center adv:text-ink">
        <select ref={ref} id={fid} {...aria} className={cx(controlBox, controlHeight.md, "adv:cursor-pointer adv:appearance-none adv:pr-10")} {...rest}>
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((o) => {
            const opt = typeof o === "string" ? { value: o, label: o } : o;
            return <option key={opt.value} value={opt.value}>{opt.label}</option>;
          })}
        </select>
        <span className="adv:pointer-events-none adv:absolute adv:right-3 adv:flex"><Icon name="expand_more" /></span>
      </div>
    </Field>
  );
});

/** The 18px box shared by checkbox and radio. */
const choiceBox = cx(
  "adv:m-0 adv:mt-0.5 adv:grid adv:size-4.5 adv:flex-none adv:cursor-pointer adv:appearance-none adv:place-content-center adv:border adv:border-control-border adv:bg-surface",
  "adv:hover:border-ink adv:checked:border-ink adv:checked:bg-ink", disabled, focusRing,
);
const checkMark = "adv:checked:after:h-1.25 adv:checked:after:w-2.5 adv:checked:after:-translate-y-px adv:checked:after:-rotate-45 adv:checked:after:border-b-2 adv:checked:after:border-l-2 adv:checked:after:border-surface adv:checked:after:content-['']";
const radioMark = "adv:rounded-full adv:checked:after:size-2 adv:checked:after:rounded-full adv:checked:after:bg-surface adv:checked:after:content-['']";
const choiceLabel = "adv:inline-flex adv:cursor-pointer adv:items-start adv:gap-2.5 adv:type-body-ui adv:text-ink adv:has-[:disabled]:cursor-not-allowed adv:has-[:disabled]:text-ink-muted";

export interface ChoiceProps extends Locked<Omit<React.InputHTMLAttributes<HTMLInputElement>, "type">> {
  label: string;
  /** Secondary line under the label. */
  description?: string;
}

function makeChoice(type: "checkbox" | "radio", mark: string, displayName: string) {
  const C = React.forwardRef<HTMLInputElement, ChoiceProps>(function Choice({ label, description, ...rest }, ref) {
    return (
      <label className={choiceLabel}>
        <input ref={ref} type={type} className={cx(choiceBox, mark)} {...rest} />
        <span>
          {label}
          {description && <span className={cx("adv:block", text.help)}>{description}</span>}
        </span>
      </label>
    );
  });
  C.displayName = displayName;
  return C;
}

/** Square checkbox, black when checked. */
export const Checkbox = makeChoice("checkbox", checkMark, "Checkbox");
/** Round radio, black when checked. Group with ChoiceGroup and a shared name. */
export const Radio = makeChoice("radio", radioMark, "Radio");

export interface ChoiceGroupProps extends Locked<React.FieldsetHTMLAttributes<HTMLFieldSetElement>> {
  legend: string;
  hint?: string;
}

/** Fieldset with a mono legend, for a set of checkboxes or radios. */
export function ChoiceGroup({ legend, hint, children, ...rest }: ChoiceGroupProps) {
  return (
    <fieldset className="adv:m-0 adv:flex adv:flex-col adv:gap-2 adv:border-0 adv:p-0" {...rest}>
      <legend className={cx(text.fieldLabel, "adv:mb-2 adv:p-0")}>{legend}</legend>
      {hint && <p className={cx(text.help, "adv:-mt-1")}>{hint}</p>}
      {children}
    </fieldset>
  );
}

export interface SwitchProps extends Locked<Omit<React.InputHTMLAttributes<HTMLInputElement>, "type">> {
  label: string;
}

/** On/off toggle for settings that apply at once. On = black track, light-green knob. */
export const Switch = React.forwardRef<HTMLInputElement, SwitchProps>(function Switch({ label, ...rest }, ref) {
  return (
    <label className={cx(choiceLabel, "adv:items-center")}>
      <input ref={ref} type="checkbox" role="switch" className={cx(
        "adv:relative adv:m-0 adv:h-6 adv:w-10 adv:flex-none adv:cursor-pointer adv:appearance-none adv:rounded-pill adv:border adv:border-control-border adv:bg-surface", motion,
        "adv:after:absolute adv:after:top-0.75 adv:after:left-0.75 adv:after:size-4 adv:after:rounded-full adv:after:bg-ink-muted adv:after:transition-transform adv:after:content-[''] adv:motion-reduce:after:transition-none",
        "adv:checked:border-ink adv:checked:bg-ink adv:checked:after:translate-x-4 adv:checked:after:bg-light-green", disabled, focusRing,
      )} {...rest} />
      {label}
    </label>
  );
});
