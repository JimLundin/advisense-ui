import * as React from "react";
import { Form as BaseForm } from "@base-ui/react/form";
import { cx } from "../../recipes";
import { own, type Locked } from "../../lock";
import { FormFillContext, OverlayFrameContext } from "../../contexts";
import { FormControlsContext, createFormControls, type FillHandler } from "../../filling";
import { focusPlace, requestReveal } from "../../focus";
import { useFillSettings } from "../../provider";
import { FormFill } from "./FormFill";

/* ---------- Form: validation, reset, and filling in from words ---------- */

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

export interface FormProps extends Locked<React.ComponentProps<typeof BaseForm>> {
  /** Fills in this form in its own way, for example with more to go by than the fields say. Default: the provider's `onFill`. */
  onFill?: FillHandler;
  /** Leaves out the pill that fills in the form from words: for signing in, and for filters. */
  hideFill?: boolean;
}

/**
 * Form with Base UI validation: fields validate on submit, then live; `errors` shows server errors by field name.
 * If the first field at fault is in a closed tab, accordion section or collapsible, a failed submit opens it.
 * Around the body and footer of a dialog or sheet it takes the frame's height, so the body scrolls and the footer stays.
 * A reset (a `type="reset"` button, or `form.reset()`) returns every control that keeps its own value to its
 * `defaultValue` and clears the validation messages. The browser's own reset only reaches native inputs, so the
 * form's content is mounted afresh instead, and the focus stays on the control that had it. Values the app owns (`value` props) are the app's to reset, in `onReset`.
 *
 * With `onFill` on the provider, a pill floats over a form of two fields or more: the person writes or says what they know, and the app's AI fills in the fields.
 * Each filled field has a mark until the person changes it, all of it can be undone, and nothing is ever sent by itself.
 */
export function Form({ children, onReset, onSubmit, onSubmitCapture, onFill, hideFill, ...rest }: FormProps) {
  const settings = useFillSettings();
  const [controls] = React.useState(createFormControls);
  const count = React.useSyncExternalStore(controls.subscribe, controls.count, () => 0);
  /* Counts the times the form was sent or reset: what was asked before then is over. */
  const [over, setOver] = React.useState(0);
  const settle = () => { controls.unmark(); setOver((n) => n + 1); };
  const form = React.useRef<HTMLFormElement>(null);
  const fillWith = onFill ?? settings.onFill;
  /* One field is as quick to write in as the box would be. */
  const fill = fillWith && !hideFill && count > 1 ? <FormFill key={over} form={form} controls={controls} onFill={fillWith} createRecorder={settings.createRecorder} /> : null;
  const inFrame = React.useContext(OverlayFrameContext);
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
    <BaseForm className={cx("adv:relative adv:flex adv:flex-col", inFrame ? "adv:min-h-0 adv:flex-1" : "adv:gap-6")} {...own(rest)} ref={form}
      render={<OwnEventsForm />}
      onSubmit={(event) => { settle(); onSubmit?.(event); }}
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
        settle();
        const active = document.activeElement;
        const name = active && nameOf(active);
        refocus.current = active && name && form.current?.contains(active) ? { name, at: namesakes(form.current, name).indexOf(active as HTMLElement) } : null;
        setRound((n) => n + 1);
      }}>
      <FormControlsContext.Provider value={controls}>
        {!inFrame && fill}
        {/* In a dialog the light of it goes over the body, which therefore has it (OverlayParts). */}
        <FormFillContext.Provider value={inFrame ? fill : null}><React.Fragment key={round}>{children}</React.Fragment></FormFillContext.Provider>
      </FormControlsContext.Provider>
    </BaseForm>
  );
}
