import * as React from "react";
import { Field as BaseField } from "@base-ui/react/field";
import { Fieldset as BaseFieldset } from "@base-ui/react/fieldset";
import { Form as BaseForm } from "@base-ui/react/form";
import { cx, text } from "../../recipes";
import { own, type Locked } from "../../lock";
import { InFieldContext, OverlayFrameContext } from "../../contexts";
import { focusPlace, requestReveal } from "../../focus";
import { useStrings } from "../../provider";
import { Icon } from "./Icon";

/* ---------- Form and Field: layout + validation ---------- */

/**
 * After a submit that validation stopped, shows the first field at fault when a closed panel hides it. Hidden panels stay
 * mounted, so their fields are validated, and focus can't reach them: the button would seem to do nothing. The Form only
 * asks; the panels around the field open themselves (useReveal).
 */
function revealInvalid(form: HTMLFormElement | null) {
  const control = form?.querySelector<HTMLElement>("[aria-invalid=true]");
  if (!control || control.getClientRects().length) return;
  requestReveal(control);
  setTimeout(() => {
    control.focus();
    /* A group (radios) is invalid as a whole and takes no focus itself: its first option does. */
    if (document.activeElement !== control) control.querySelector<HTMLElement>("[tabindex='0'], input, button")?.focus();
  });
}

/** What a control is called, whichever time it was mounted: its generated ids are new after a reset. */
const nameOf = (el: Element) => [el.tagName, ...["type", "name", "role", "aria-label"].map((a) => el.getAttribute(a)), el.tagName === "BUTTON" ? el.textContent : ""].join("|");
const namesakes = (form: HTMLElement, name: string) => Array.from(form.querySelectorAll<HTMLElement>("input, textarea, select, button, a, [tabindex]")).filter((el) => nameOf(el) === name);

/**
 * A form that answers only for itself. React passes the events of a dialog on to the place it was declared in, so
 * without this a form in a dialog inside a page's form would submit the page's form as well.
 */
const OwnEventsForm = React.forwardRef<HTMLFormElement, React.FormHTMLAttributes<HTMLFormElement>>(function OwnEventsForm({ onSubmit, ...form }, ref) {
  return <form ref={ref} {...form} onSubmit={(event) => { if (event.target === event.currentTarget) onSubmit?.(event); }} />;
});

/**
 * Form with Base UI validation: fields validate on submit, then live; `errors` shows server errors by field name.
 * If the first field at fault is in a closed tab, accordion section or collapsible, a failed submit opens it.
 * Around the body and footer of a dialog or sheet it takes the frame's height, so the body scrolls and the footer stays.
 * A reset (a `type="reset"` button, or `form.reset()`) returns every control that keeps its own value to its
 * `defaultValue` and clears the validation messages. The browser's own reset only reaches native inputs, so the
 * form's content is mounted afresh instead, and the focus stays on the control that had it. Values the app owns (`value` props) are the app's to reset, in `onReset`.
 */
export function Form({ children, onReset, onSubmitCapture, ...rest }: Locked<React.ComponentProps<typeof BaseForm>>) {
  const inFrame = React.useContext(OverlayFrameContext);
  const form = React.useRef<HTMLFormElement>(null);
  const [round, setRound] = React.useState(0);
  const refocus = React.useRef<{ name: string; at: number } | null>(null);
  /* A server's answer comes later than the submit, as `errors` here or as `error` on a Field: look again when it does. */
  const waiting = React.useRef(false);
  React.useEffect(() => {
    if (!waiting.current) return;
    /* After the fields have taken the errors in. */
    const look = setTimeout(() => {
      if (!form.current?.querySelector("[aria-invalid=true]")) return;
      waiting.current = false;
      revealInvalid(form.current);
    });
    return () => clearTimeout(look);
  });
  React.useEffect(() => {
    /* The control that had the focus was mounted afresh with the rest: hand the focus back to it, or keep it at the form. */
    const had = refocus.current;
    refocus.current = null;
    if (!had || !form.current || document.activeElement !== document.body) return;
    const again = namesakes(form.current, had.name)[had.at];
    if (again) again.focus({ preventScroll: true });
    else focusPlace(form.current);
  }, [round]);
  return (
    <BaseForm className={cx("adv:flex adv:flex-col", inFrame ? "adv:min-h-0 adv:flex-1" : "adv:gap-6")} {...own(rest)} ref={form}
      render={<OwnEventsForm />}
      onSubmitCapture={(event) => {
        if (event.target !== event.currentTarget) return;
        onSubmitCapture?.(event);
        waiting.current = true;
        setTimeout(() => revealInvalid(form.current));
      }}
      onReset={(event) => {
        if (event.target !== event.currentTarget) return;
        onReset?.(event);
        if (event.defaultPrevented) return;
        const active = document.activeElement;
        const name = active && nameOf(active);
        refocus.current = active && name && form.current?.contains(active) ? { name, at: namesakes(form.current, name).indexOf(active as HTMLElement) } : null;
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
    <BaseField.Root data-adv-field="" className="adv:flex adv:min-w-0 adv:flex-col adv:gap-1.5" invalid={invalid ?? (error ? true : undefined)} {...own(rest)}>
      <BaseField.Label className={text.fieldLabel}>
        {label}
        {optional && <span className={cx("adv:font-normal", text.muted)}> {t.optional}</span>}
      </BaseField.Label>
      <InFieldContext.Provider value>{children}</InFieldContext.Provider>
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
}
/** A titled group of related controls: a CheckboxGroup, a RadioGroup, or several Fields, which it spaces. */
export function Fieldset({ legend, description, children, ...rest }: FieldsetProps) {
  return (
    <BaseFieldset.Root className="adv:m-0 adv:flex adv:min-w-0 adv:flex-col adv:gap-2 adv:border-0 adv:p-0" {...own(rest)}>
      <BaseFieldset.Legend className={cx(text.fieldLabel, "adv:mb-1 adv:p-0")}>{legend}</BaseFieldset.Legend>
      {description && <p className={cx(text.help, "adv:-mt-1")}>{description}</p>}
      {/* Fields stand as far apart as in a Section; options (checkboxes, radios) stay close. */}
      <div className="adv:flex adv:flex-col adv:gap-2 adv:has-[[data-adv-field]]:gap-(--adv-rhythm-box)">{children}</div>
    </BaseFieldset.Root>
  );
}
