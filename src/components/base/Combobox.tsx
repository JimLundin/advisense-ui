import * as React from "react";
import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { emptyState, cx, controlHeight, controlSquare, positioner, listPopup, optionLabel, listSeparator, optionItem, optionIndicator, iconButton, controlGroup, groupInput, tagShape, tagText, tagRemove, ground } from "../../recipes";
import { own, locked, type Locked, type PartProps } from "../../lock";
import type { ElementRef } from "../../hooks";
import { SurfacePortal } from "../../surface";
import { useStrings } from "../../provider";
import { choiceFor, choicesFor, itemKey, toOptions, useFillable, useOwnValue, type Choice } from "../../filling";
import { Icon } from "./Icon";

/* ---------- Combobox: pick from a long list by typing ---------- */

/** The frame the list opens under: the input row, or the chips box of a multi-select. */
const AnchorContext = React.createContext<ElementRef<HTMLDivElement> | null>(null);

/** The items to choose from, also those in groups. */
const choicesIn = (items: unknown, label: (item: unknown) => string = labelOf): Choice<unknown>[] => (Array.isArray(items) ? items : [])
  .flatMap((item: { items?: unknown }) => (item?.items ? choicesIn(item.items, label) : [{ item, value: itemKey(item), label: label(item) }]));

/**
 * Root. Pass `items` (strings or {value,label}) and render ComboboxInput (one value) or ComboboxChips
 * (`multiple`), then ComboboxContent. The first match is highlighted while typing, so Enter picks it.
 */
export function Combobox<Value, Multiple extends boolean | undefined = false, Item = Value>(props: BaseCombobox.Root.Props<Value, Multiple, Item>) {
  const anchor = React.useRef<HTMLDivElement>(null);
  const { value: given, defaultValue, onValueChange, items, multiple, name, disabled, readOnly, required, itemToStringLabel } = props;
  const { value, set, fill } = useOwnValue<unknown>(given, defaultValue ?? (multiple ? [] : null), onValueChange);
  const choices = () => choicesIn(items, itemToStringLabel as ((item: unknown) => string) | undefined);
  const { touched } = useFillable({
    type: multiple ? "choices" : "choice", name, required, off: disabled || readOnly || !items,
    options: () => toOptions(choices()),
    read: () => (Array.isArray(value) ? value.map(itemKey) : value === null ? null : itemKey(value)),
    write: (answer) => {
      if (answer === null) { fill(multiple ? [] : null); return true; }
      const found = multiple ? choicesFor(choices(), answer)?.map((c) => c.item) : choiceFor(choices(), answer)?.item;
      if (found === undefined) return false;
      fill(found);
      return true;
    },
  });
  return (
    <AnchorContext.Provider value={anchor}>
      <BaseCombobox.Root autoHighlight {...own(props)} defaultValue={undefined} value={value as typeof given} onValueChange={(next, details) => { touched(); set(next, details); }} />
    </AnchorContext.Provider>
  );
}

/**
 * Escape closes the list and does nothing else. Base UI also clears the value when Escape is pressed on a closed
 * box, which threw away every choice of a multi-select, and kept the key from the dialog around it.
 * Enter on text that matches nothing puts the box back to its value, and does not submit the form as well: the form
 * would send the old value while the box still shows the text.
 */
function settleFirst(onKeyDown: BaseCombobox.Input.Props["onKeyDown"]): NonNullable<BaseCombobox.Input.Props["onKeyDown"]> {
  return (event) => {
    onKeyDown?.(event);
    if (event.key === "Escape" && event.currentTarget.getAttribute("aria-expanded") !== "true") event.preventBaseUIHandler();
    if (event.key === "Enter" && event.currentTarget.value !== "" && event.currentTarget.hasAttribute("data-list-empty")) event.preventDefault();
  };
}

const comboTrigger = cx(iconButton, controlSquare.sm, "adv:rounded-full");

export interface ComboboxInputProps extends Locked<BaseCombobox.Input.Props> {
  /** Shows a clear button when there is a value. */
  showClear?: boolean;
}
/** Text box that filters the list; the chevron opens it. Put it inside Field for a label. */
export function ComboboxInput({ showClear = true, ...rest }: ComboboxInputProps) {
  const t = useStrings();
  const anchor = React.useContext(AnchorContext);
  return (
    <BaseCombobox.InputGroup ref={anchor ?? undefined} className={cx(controlGroup, controlHeight.md, "adv:gap-1 adv:pr-1")}>
      <BaseCombobox.Input className={groupInput} {...own(rest)} onKeyDown={settleFirst(rest.onKeyDown)} />
      {showClear && (
        <BaseCombobox.Clear className={comboTrigger} aria-label={t.clear}>
          <Icon name="close" size={16} />
        </BaseCombobox.Clear>
      )}
      <BaseCombobox.Trigger className={comboTrigger} aria-label={t.openList}>
        <Icon name="expand_more" />
      </BaseCombobox.Trigger>
    </BaseCombobox.InputGroup>
  );
}

export interface ComboboxChipsProps extends Locked<BaseCombobox.Input.Props> {
  /** Text for a chip's value. Default: the item itself, or its `label`. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- items have the app's own type; `any` lets a typed callback be passed.
  chipLabel?: (item: any) => string;
}
const labelOf = (item: unknown): string => {
  if (typeof item !== "object" || item === null) return String(item);
  const { label, value } = item as { label?: unknown; value?: unknown };
  return String(label ?? value);
};

/**
 * The box of a multi-select (`<Combobox multiple>`): each chosen value is a chip with a remove button, followed by
 * the text box that filters the list. Backspace removes the last chip. The box grows in height as chips wrap.
 */
export function ComboboxChips({ chipLabel = labelOf, placeholder, ...rest }: ComboboxChipsProps) {
  const t = useStrings();
  const anchor = React.useContext(AnchorContext);
  return (
    <BaseCombobox.Chips ref={anchor ?? undefined} className={cx(controlGroup, "adv:min-h-(--adv-control-md) adv:pointer-coarse:min-h-(--adv-control-lg) adv:flex-wrap adv:gap-1 adv:py-1 adv:pr-1 adv:pl-1.5")}>
      <BaseCombobox.Value>
        {(value: unknown[]) => (
          <>
            {value.map((item, index) => {
              const label = chipLabel(item);
              return (
                <BaseCombobox.Chip key={`${index}:${label}`} className={cx(tagShape, ground.subtle)} aria-label={label}>
                  <span className={tagText} title={label}>{label}</span>
                  <BaseCombobox.ChipRemove className={tagRemove} aria-label={t.remove(label)}><span aria-hidden>×</span></BaseCombobox.ChipRemove>
                </BaseCombobox.Chip>
              );
            })}
            <BaseCombobox.Input className={cx(groupInput, "adv:h-7 adv:min-w-24 adv:px-1.5")} placeholder={value.length ? undefined : placeholder} {...own(rest)} onKeyDown={settleFirst(rest.onKeyDown)} />
          </>
        )}
      </BaseCombobox.Value>
      <BaseCombobox.Trigger className={cx(comboTrigger, "adv:ml-auto")} aria-label={t.openList}>
        <Icon name="expand_more" />
      </BaseCombobox.Trigger>
    </BaseCombobox.Chips>
  );
}

export interface ComboboxContentProps extends PartProps {
  /** Shown when nothing matches. */
  emptyText?: string;
  /** Render function for each item (or group), as Base UI's List expects; or static children. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- as above: the item type is the app's.
  children: React.ReactNode | ((item: any, index: number) => React.ReactNode);
}
/** While the list is open, turning or resizing the window keeps the field it belongs to in view. Drawn inside the list, so it lives as long. */
function KeepFieldInView({ field }: { field: ElementRef<HTMLDivElement> | null }) {
  React.useEffect(() => {
    let frame = 0;
    const show = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(() => field?.current?.scrollIntoView({ block: "nearest" })); };
    window.addEventListener("resize", show);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("resize", show); };
  }, [field]);
  return null;
}
/** The filtered list under the input. */
export function ComboboxContent({ emptyText, children, ...rest }: ComboboxContentProps) {
  const t = useStrings();
  const anchor = React.useContext(AnchorContext);
  return (
    <SurfacePortal popup part={BaseCombobox.Portal}>
      <BaseCombobox.Positioner className={positioner} sideOffset={4} anchor={anchor ?? undefined}>
        <BaseCombobox.Popup className={cx(listPopup, "adv:max-w-(--available-width)")} {...own(rest)}>
          <KeepFieldInView field={anchor} />
          <BaseCombobox.Empty className={emptyState}>{emptyText ?? t.noResults}</BaseCombobox.Empty>
          <BaseCombobox.List className="adv:data-empty:p-0">{children}</BaseCombobox.List>
        </BaseCombobox.Popup>
      </BaseCombobox.Positioner>
    </SurfacePortal>
  );
}
/** One choice in the list, with a check mark when it is chosen. Give it the item as `value`. */
export function ComboboxItem({ children, ...rest }: Locked<BaseCombobox.Item.Props>) {
  return (
    <BaseCombobox.Item className={optionItem} {...own(rest)}>
      {children}
      <BaseCombobox.ItemIndicator className={optionIndicator}><Icon name="check" size={16} /></BaseCombobox.ItemIndicator>
    </BaseCombobox.Item>
  );
}
/** Related choices under a ComboboxLabel. Give it the group's `items`. */
export const ComboboxGroup = locked<BaseCombobox.Group.Props>(BaseCombobox.Group, "ComboboxGroup");
/** Inside a ComboboxGroup: draws each of the group's items that match, through a function. */
export const ComboboxCollection = BaseCombobox.Collection;
/** Small upper-case heading of a ComboboxGroup. */
export function ComboboxLabel(props: Locked<BaseCombobox.GroupLabel.Props>) {
  return <BaseCombobox.GroupLabel className={optionLabel} {...own(props)} />;
}
/** Line between groups of choices. */
export function ComboboxSeparator(props: Locked<BaseCombobox.Separator.Props>) {
  return <BaseCombobox.Separator className={listSeparator} {...own(props)} />;
}
