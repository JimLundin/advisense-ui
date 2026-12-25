import * as React from "react";
import { Autocomplete as BaseAutocomplete } from "@base-ui/react/autocomplete";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { emptyState, cx, listItem, listLabel, backdrop, overlaySurface, popMotion, shortcut } from "../recipes";
import { own, type PartProps } from "../lock";
import { SurfacePortal } from "../surface";
import { useStrings } from "../provider";
import { Icon } from "./Icon";
import { Kbd } from "./Feedback";

/* ---------- Command: searchable list of actions ---------- */

export interface CommandItem {
  /** Unique id of the action. */
  value: string;
  /** What it does. The search matches this text. */
  label: string;
  /** Material Symbols name. */
  icon?: string;
  /** Keyboard shortcut hint, e.g. "⌘K". */
  shortcut?: string;
  /** Runs the item, pressed or chosen with Enter. */
  onClick: () => void;
}
export interface CommandGroup {
  /** Heading of the group. Each group needs its own. */
  label: string;
  /** The actions in the group. */
  items: CommandItem[];
}

export interface CommandProps extends PartProps {
  /** The actions, in groups. */
  groups: CommandGroup[];
  /** Text in the empty search box, and its accessible name. Default: the provider's "Search". */
  placeholder?: string;
  /** Shown when nothing matches. Default: the provider's "No results." */
  emptyText?: string;
  /** Called after an item runs (CommandDialog uses it to close). */
  onDone?: () => void;
}

/* The focus ring is drawn inside the whole search row, icon included, not as a box around the bare input. */
const searchRowRing = "adv:has-[input:focus-visible]:outline-solid adv:has-[input:focus-visible]:-outline-offset-2 adv:has-[input:focus-visible]:outline-focus-ring";

/** Search box over grouped actions. Arrow keys move, Enter runs. Inline: use CommandDialog for the ⌘K palette. */
export function Command({ groups, placeholder: placeholderProp, emptyText, onDone, ...rest }: CommandProps) {
  const t = useStrings();
  const placeholder = placeholderProp ?? t.search;
  const hintId = React.useId();
  return (
    <BaseAutocomplete.Root open inline items={groups} autoHighlight="always" keepHighlight
      itemToStringValue={(i: CommandItem) => i.label}>
      <div {...own(rest)}>
      <div className={cx("adv:flex adv:items-center adv:gap-2 adv:rounded-t-(--adv-shape-surface) adv:border-b adv:border-hairline adv:px-3.5 adv:text-ink-muted", searchRowRing, onDone ? "adv:has-[input:focus-visible]:outline-(length:--adv-search-ring)" : "adv:has-[input:focus-visible]:outline-2")}>
        <Icon name="search" />
        <BaseAutocomplete.Input placeholder={placeholder} aria-label={placeholder} aria-describedby={hintId}
          className={cx("adv:h-(--adv-control-lg) adv:min-w-0 adv:flex-1 adv:bg-transparent adv:type-body-ui adv:text-ink adv:placeholder:text-ink-muted adv:pointer-coarse:text-[length:calc(16px*var(--adv-text-scale))] adv:outline-none")} />
      </div>
      <div className="adv:max-h-[min(60dvh,24rem)] adv:overflow-y-auto adv:overscroll-contain adv:py-1">
        <BaseAutocomplete.Empty className={emptyState}>{emptyText ?? t.noResults}</BaseAutocomplete.Empty>
        <BaseAutocomplete.List>
          {(g: CommandGroup) => (
            <BaseAutocomplete.Group key={g.label} items={g.items}>
              <BaseAutocomplete.GroupLabel className={listLabel}>{g.label}</BaseAutocomplete.GroupLabel>
              <BaseAutocomplete.Collection>
                {(i: CommandItem) => (
                  <BaseAutocomplete.Item key={i.value} value={i} className={listItem} onClick={() => { i.onClick(); onDone?.(); }}>
                    {i.icon && <Icon name={i.icon} size={16} />}
                    <span className="adv:min-w-0 adv:truncate">{i.label}</span>
                    {i.shortcut && <span className={shortcut}>{i.shortcut}</span>}
                  </BaseAutocomplete.Item>
                )}
              </BaseAutocomplete.Collection>
            </BaseAutocomplete.Group>
          )}
        </BaseAutocomplete.List>
      </div>
      <div id={hintId} className="adv:flex adv:items-center adv:gap-1.5 adv:border-t adv:border-hairline adv:px-3.5 adv:py-2 adv:type-label adv:text-ink-muted">
        <Kbd>↑↓</Kbd> {t.toMove} <Kbd>Enter</Kbd> {t.toRun}{onDone && <> <Kbd>Esc</Kbd> {t.toClose}</>}
      </div>
      </div>
    </BaseAutocomplete.Root>
  );
}

export interface CommandDialogProps extends Omit<CommandProps, "onDone"> {
  /** Whether the palette is open. The app owns this. */
  open: boolean;
  /** Called when the palette asks to open or close: after an action, Escape or a press outside. */
  onOpenChange: (open: boolean) => void;
}
/** The command palette: Command in a dialog near the top of the screen. Bind ⌘K / Ctrl+K in the app. */
export function CommandDialog({ open, onOpenChange, ...rest }: CommandDialogProps) {
  const t = useStrings();
  return (
    <BaseDialog.Root open={open} onOpenChange={onOpenChange}>
      <SurfacePortal part={BaseDialog.Portal}>
        <BaseDialog.Backdrop className={backdrop} />
        <BaseDialog.Viewport className="adv:fixed adv:inset-0 adv:z-(--adv-layer-overlay) adv:flex adv:items-start adv:justify-center adv:px-3 adv:pt-[12vh]">
          <BaseDialog.Popup aria-label={t.commandPalette}
            className={cx(overlaySurface, popMotion, "adv:w-full adv:max-w-140 adv:border adv:border-edge adv:overflow-clip adv:rounded-(--adv-shape-surface) adv:data-starting-style:scale-97 adv:data-ending-style:scale-97")}>
            <Command {...own(rest)} onDone={() => onOpenChange(false)} />
          </BaseDialog.Popup>
        </BaseDialog.Viewport>
      </SurfacePortal>
    </BaseDialog.Root>
  );
}
