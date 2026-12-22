import * as React from "react";
import { Field as BaseField } from "@base-ui/react/field";
import { Fieldset as BaseFieldset } from "@base-ui/react/fieldset";
import { Form as BaseForm } from "@base-ui/react/form";
import {
  cx, type Locked, text, own } from "../recipes";
import { useStrings } from "../provider";
import { InFieldContext, OverlayFrameContext } from "../hooks";
import { Icon } from "./Icon";


/* ---------- Form and Field: layout + validation ---------- */

/** Opens the tab, accordion section or collapsible that hides `panel`. */
function openPanel(panel: Element) {
  const labelledBy = panel.getAttribute("aria-labelledby");
  const trigger = labelledBy ? document.getElementById(labelledBy) : panel.closest("[data-adv-collapsible]")?.querySelector<HTMLElement>("[aria-expanded=false]");
  trigger?.click();
}

/**
 * After a submit that validation stopped, shows the first field at fault when a closed tab or section hides it. Hidden
 * panels stay mounted, so their fields are validated, and focus can't reach them: the button would seem to do nothing.
 */
function revealInvalid(form: HTMLFormElement | null) {
  const control = form?.querySelector<HTMLElement>("[aria-invalid=true]");
  if (!control || control.getClientRects().length) return;
  for (let panel = control.closest("[hidden]"); panel; panel = panel.parentElement?.closest("[hidden]") ?? null) openPanel(panel);
  setTimeout(() => control.focus());
}

/**
 * Form with Base UI validation: fields validate on submit, then live; `errors` shows server errors by field name.
 * If the first field at fault is in a closed tab, accordion section or collapsible, a failed submit opens it.
 * Around the body and footer of a dialog or sheet it takes the frame's height, so the body scrolls and the footer stays.
 * A reset (a `type="reset"` button, or `form.reset()`) returns every control that keeps its own value to its
 * `defaultValue` and clears the validation messages. The browser's own reset only reaches native inputs, so the
 * form's content is mounted afresh instead. Values the app owns (`value` props) are the app's to reset, in `onReset`.
 */
export function Form({ children, onReset, onSubmitCapture, ...rest }: Locked<React.ComponentProps<typeof BaseForm>>) {
  const inFrame = React.useContext(OverlayFrameContext);
  const form = React.useRef<HTMLFormElement>(null);
  const [round, setRound] = React.useState(0);
  const refocus = React.useRef(false);
  React.useEffect(() => {
    /* The reset button was mounted afresh with the rest: hand the focus back to it. */
    if (refocus.current) form.current?.querySelector<HTMLElement>("[type=reset]")?.focus();
    refocus.current = false;
  }, [round]);
  return (
    <BaseForm className={cx("adv:flex adv:flex-col", inFrame ? "adv:min-h-0 adv:flex-1" : "adv:gap-6")} {...own(rest)} ref={form}
      onSubmitCapture={(event) => { onSubmitCapture?.(event); setTimeout(() => revealInvalid(form.current)); }}
      onReset={(event) => {
        onReset?.(event);
        if (event.defaultPrevented) return;
        refocus.current = !!form.current?.contains(document.activeElement);
        setRound((n) => n + 1);
      }}>
      <React.Fragment key={round}>{children}</React.Fragment>
    </BaseForm>
  );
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
      <InFieldContext.Provider value>{children}</InFieldContext.Provider>
      {description && <BaseField.Description className={text.help}>{description}</BaseField.Description>}
      {/* The message is Base UI's (native constraint, `validate`, the Form's `errors`) unless `error` is given.
          It goes through `render`: children here would replace the message instead of joining it. */}
      <BaseField.Error className={cx(text.error, "adv:flex adv:items-start adv:gap-1.5")} match={error ? true : undefined}
        render={({ children: message, ...box }) => (
          <div {...box}>
            <span className="adv:flex adv:h-lh adv:flex-none adv:items-center"><Icon name="error" size={16} /></span>
            <span className="adv:min-w-0">{error ?? message}</span>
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

