import * as React from "react";
import { Field as BaseField } from "@base-ui/react/field";
import { Input as BaseInput } from "@base-ui/react/input";
import {
  cx, type Locked, controlBox, controlHeight, text,
  controlGroup, groupInput, own, type PartProps } from "../recipes";
import { Icon } from "./Icon";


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

export interface InputGroupAddonProps extends PartProps {
  /** Side of the input. Default "start". */
  align?: "start" | "end";
  /** An Icon, a short text ("https://", "SEK", "kg"), or ghost Buttons at size sm. */
  children: React.ReactNode;
}
/** Content at the start or end of an InputGroup. Text and icons are muted; Buttons keep their own look. */
export function InputGroupAddon({ align = "start", children, ...rest }: InputGroupAddonProps) {
  return (
    <span className={cx("adv:flex adv:h-full adv:flex-none adv:items-center adv:gap-1 adv:whitespace-nowrap", text.muted,
      align === "start" ? "adv:order-first adv:pl-3 adv:-mr-2" : "adv:order-last adv:pr-3.5 adv:has-[button]:pr-1 adv:-ml-2")} {...own(rest)}>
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

/** Multi-line text input in the same box as Input. */
export const Textarea = React.forwardRef<HTMLTextAreaElement, Locked<React.TextareaHTMLAttributes<HTMLTextAreaElement>>>(function Textarea({ rows = 4, ...rest }, ref) {
  return <BaseField.Control render={<textarea ref={ref} rows={rows} />} className={cx(controlBox, "adv:w-full adv:resize-y adv:py-2.5")} {...own(rest as object)} />;
});

