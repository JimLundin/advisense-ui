import * as React from "react";
import { Field as BaseField } from "@base-ui/react/field";
import { Input as BaseInput } from "@base-ui/react/input";
import {
  cx, type Locked, controlBox, controlHeight, text,
  controlGroup, groupInput, own } from "../recipes";
import { Icon } from "./Icon";


/* ---------- Input and InputGroup ---------- */

/**
 * A text box with parts attached: icons, units, prefixes and buttons inside one frame. The frame takes focus and
 * invalid state from its input. Compose InputGroupAddon (start or end) and one InputGroupInput.
 */
export function InputGroup({ children }: { children: React.ReactNode }) {
  return <div className={cx(controlGroup, controlHeight.md)}>{children}</div>;
}

export interface InputGroupAddonProps {
  /** Side of the input. Default "start". */
  align?: "start" | "end";
  /** An Icon, a short text ("https://", "SEK", "kg"), or ghost Buttons at size sm. */
  children: React.ReactNode;
}
/** Content at the start or end of an InputGroup. Text and icons are muted; Buttons keep their own look. */
export function InputGroupAddon({ align = "start", children }: InputGroupAddonProps) {
  return (
    <span className={cx("adv:flex adv:h-full adv:flex-none adv:items-center adv:gap-1 adv:whitespace-nowrap", text.muted,
      align === "start" ? "adv:order-first adv:pl-3 adv:-mr-2" : "adv:order-last adv:pr-1 adv:-ml-2")}>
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

