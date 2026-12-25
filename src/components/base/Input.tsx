import * as React from "react";
import { Field as BaseField } from "@base-ui/react/field";
import { Input as BaseInput } from "@base-ui/react/input";
import { cx, controlBox, controlHeight, text, controlFrame, controlGroup, groupInput, actionRow, looseEnds, plainEdge, writeBox } from "../../recipes";
import { own, type Locked, type PartProps } from "../../lock";
import { useLayout, useMergedRef, type ElementRef } from "../../hooks";
import { InBarContext, TextBoxContext } from "../../contexts";
import { wordsIn } from "../../content";
import { Icon } from "./Icon";

const nothing = () => {};

/* ---------- Input and InputGroup ---------- */

/**
 * A text box with parts attached: icons, units, prefixes and buttons inside one frame. The frame takes focus and
 * invalid state from its input, and a press on an icon or a unit goes to the input. Compose InputGroupAddon (start or
 * end) and one InputGroupInput.
 */
export function InputGroup({ children, ...rest }: PartProps & { children: React.ReactNode }) {
  /* A press on the frame, an icon or a unit would take the focus off the input. Controls in an addon keep their press. */
  const press = (event: React.MouseEvent<HTMLDivElement>) => {
    const group = event.currentTarget, target = event.target as Element;
    /* Only inside the group: the dialog or tab panel around it can take focus as well, and a menu opened from an addon is elsewhere on the page. */
    const control = target.closest("input, textarea, button, a, select, label, [tabindex]");
    if (event.button !== 0 || !group.contains(target) || (control && group.contains(control))) return;
    event.preventDefault();
    group.querySelector<HTMLElement>("input, textarea")?.focus();
  };
  return <div className={cx(controlGroup, controlHeight.md, "adv:cursor-text")} {...own(rest)} onMouseDown={press}>{children}</div>;
}

/** Buttons in a frame stand inside its line, whatever size they ask for. A finger still gets the height of the frame. */
const inFrame = "adv:[--adv-control-md:var(--adv-control-sm)] adv:pointer-fine:[--adv-control-lg:var(--adv-control-sm)] adv:pointer-coarse:[--adv-control-lg:--spacing(10)] adv:[--adv-press-out:--spacing(1)]";

export interface InputGroupAddonProps extends PartProps {
  /** Side of the input. Default "start". */
  align?: "start" | "end";
  /** An Icon, a short text ("https://", "SEK", "kg"), or ghost Buttons at size sm. */
  children: React.ReactNode;
}
/** Content at the start or end of an InputGroup. Text and icons are muted; Buttons keep their own look. */
export function InputGroupAddon({ align = "start", children, ...rest }: InputGroupAddonProps) {
  return (
    <span className={cx("adv:flex adv:h-full adv:max-w-1/2 adv:flex-none adv:items-center adv:gap-1 adv:whitespace-nowrap", text.muted, plainEdge, inFrame,
      align === "start" ? "adv:order-first adv:pl-3 adv:has-[button]:pl-1 adv:-mr-2" : "adv:order-last adv:pr-3.5 adv:has-[button]:pr-1 adv:-ml-2")} {...own(rest)}>
      {children}
    </span>
  );
}

/** The input inside an InputGroup. Takes every Input prop. */
export const InputGroupInput = React.forwardRef<HTMLInputElement, Locked<BaseInput.Props>>(function InputGroupInput(props, ref) {
  return <BaseInput ref={ref} className={groupInput} {...own(props)} />;
});

export interface InputProps extends Locked<BaseInput.Props> {
  /** Material Symbols name inside the field on the left, e.g. "search". Shorthand for an InputGroup with one icon addon. */
  icon?: string;
}
/** Single-line text input: square, control-md tall. Put it inside Field for its label and messages. */
export const Input = React.forwardRef<HTMLInputElement, InputProps>(function Input({ icon, ...rest }, ref) {
  if (!icon) return <BaseInput ref={ref} className={cx(controlBox, controlHeight.md, "adv:w-full")} {...own(rest)} />;
  return (
    <InputGroup>
      <InputGroupAddon><Icon name={icon} /></InputGroupAddon>
      <InputGroupInput ref={ref} {...own(rest)} />
    </InputGroup>
  );
});

/** Browsers without `field-sizing` need the height of the text measured, on every change of the text and of the width. Only while `on`. */
function useTextHeight(box: ElementRef<HTMLTextAreaElement>, on: boolean, value: unknown) {
  const fit = React.useCallback(() => {
    const el = box.current;
    if (!on || !el || CSS.supports("field-sizing", "content")) return;
    el.style.height = "0";
    el.style.height = `${el.scrollHeight + el.offsetHeight - el.clientHeight}px`;
  }, [box, on]);
  useLayout(fit, [fit, value]);
  React.useEffect(() => {
    if (!on) return;
    let width = 0;
    const observer = new ResizeObserver(([entry]) => { if (entry.contentRect.width !== width) { width = entry.contentRect.width; fit(); } });
    if (box.current) observer.observe(box.current);
    return () => observer.disconnect();
  }, [box, on, fit]);
}

/**
 * In a MessageBar (InBarContext) the bar is the frame. The text starts as one line and grows, up to 160px, and then scrolls.
 * The bar says in --adv-field-in how much further in the text starts once a question has joined it.
 */
const inBar = cx(writeBox, "adv:block adv:w-full adv:pl-[calc(var(--adv-write-side)+var(--adv-joined,0)*var(--adv-field-in,0px))] adv:min-h-(--adv-control-md) adv:pointer-coarse:min-h-(--adv-control-lg) adv:resize-none adv:placeholder:whitespace-nowrap adv:placeholder:-mr-(--adv-write-side) adv:placeholder:mask-r-from-[calc(100%-var(--adv-write-side))] adv:field-sizing-content adv:max-h-40 adv:overflow-y-auto adv:py-[max(calc((var(--adv-control-md)-1lh)/2-1px),4px)] adv:pointer-coarse:py-[max(calc((var(--adv-control-lg)-1lh)/2-1px),4px)] adv:short:max-h-20");

export interface TextareaProps extends Locked<React.TextareaHTMLAttributes<HTMLTextAreaElement>> {
  /** Under the text, inside the box: a Dictation, or icon-only ghost Buttons. */
  actions?: React.ReactNode;
}
/** Multi-line text input in the same box as Input. */
export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea({ rows = 4, actions, ...rest }, ref) {
  const box = React.useRef<HTMLTextAreaElement>(null);
  const both = useMergedRef(ref, box);
  const bar = React.useContext(InBarContext);
  useTextHeight(box, bar, rest.value);
  if (!actions) return <BaseField.Control render={<textarea ref={both} rows={rows} />} className={bar ? inBar : cx(controlBox, "adv:w-full adv:resize-y adv:py-2.5")} {...own(rest as object)} />;
  /* The control is still the textarea: its props, with what the Field says (disabled, invalid), go on it, inside the frame. */
  return (
    <BaseField.Control ref={both} className={cx(groupInput, "adv:block adv:w-full adv:resize-y adv:py-2.5")} {...own(rest as object)}
      render={(control) => {
        const input = control as React.ComponentPropsWithRef<"textarea">;
        return (
          <div className={cx(controlFrame, "adv:w-full")}>
            <textarea rows={rows} {...input} />
            <div className={cx(actionRow, looseEnds, plainEdge, "adv:min-h-11 adv:gap-1 adv:px-1 adv:pb-1 adv:screen-only")}>
              <TextBoxContext.Provider value={{ box, off: !!(input.disabled || input.readOnly), onDictation: nothing }}>{wordsIn(actions)}</TextBoxContext.Provider>
            </div>
          </div>
        );
      }} />
  );
});
