/**
 * Shared style recipes. Every pattern used by more than one component is defined here, once.
 * Components compose these; they never restate them. Values come from the generated theme
 * (tokens/tokens.json), so nothing here holds a raw colour, font or size.
 */

/** Joins class names, skipping falsy values. Internal: components do not accept outside classes. */
export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

/** Strips the styling hooks from a props type: apps choose variants and content, never the look. */
export type Locked<T> = Omit<T, "className" | "style">;

/** Keyboard focus: 2px focus-ring outline, offset 2px. On every interactive element. */
export const focusRing =
  "adv:outline-none adv:focus-visible:outline-2 adv:focus-visible:outline-offset-2 adv:focus-visible:outline-focus-ring";

/** Colour transitions, switched off under reduced motion. */
export const motion = "adv:transition-colors adv:duration-150 adv:motion-reduce:transition-none";

/** The pill shape shared by buttons, tags, status pills, segmented tabs and pagination. */
export const pill = "adv:inline-flex adv:items-center adv:justify-center adv:whitespace-nowrap adv:rounded-pill";

/** Selected / current state: black ground, surface text. Tags, segmented tabs, pagination. */
export const selected = "adv:bg-ink adv:text-surface";

/** Quiet hover for low-emphasis items: ghost buttons, pagination, side navigation. */
export const hoverQuiet = "adv:hover:bg-surface-subtle";

/** Disabled look for every control. */
export const disabled =
  "adv:disabled:cursor-not-allowed adv:disabled:border-hairline adv:disabled:bg-surface-subtle adv:disabled:text-ink-muted";

/** Control heights (size tokens), shared by buttons, inputs and selects so they line up. */
export type ControlSize = "sm" | "md" | "lg";
export const controlHeight: Record<ControlSize, string> = {
  sm: "adv:h-(--control-sm)",
  md: "adv:h-(--control-md)",
  lg: "adv:h-(--control-lg)",
};
export const controlSquare: Record<ControlSize, string> = {
  sm: "adv:size-(--control-sm)",
  md: "adv:size-(--control-md)",
  lg: "adv:size-(--control-lg)",
};

/** The box of every text-entry control: square, control-border, ink text. */
export const controlBox = cx(
  "adv:w-full adv:rounded-none adv:border adv:border-control-border adv:bg-surface adv:px-3.5 adv:type-body-ui adv:text-ink adv:placeholder:text-ink-muted",
  "adv:outline-none adv:hover:border-ink adv:focus-visible:border-ink adv:focus-visible:outline-2 adv:focus-visible:outline-offset-0 adv:focus-visible:outline-focus-ring",
  "adv:aria-[invalid=true]:border-status-red adv:aria-[invalid=true]:shadow-[inset_0_0_0_1px_var(--status-red)]",
  disabled,
);

/**
 * Muted text colour. ink-muted by default; grounds reset it to on-accent, because mid-grey on the
 * accents is only 3.6:1. Every secondary text role uses this, so it is correct on any ground.
 */
const muted = "adv:text-[var(--muted,var(--ink-muted))]";

/** Text roles. */
export const text = {
  fieldLabel: "adv:type-label adv:text-ink",
  help: `adv:m-0 adv:type-caption ${muted}`,
  error: "adv:m-0 adv:type-caption adv:text-status-red",
  eyebrow: `adv:m-0 adv:type-eyebrow adv:uppercase ${muted}`,
  meta: `adv:type-label ${muted}`,
  muted,
  action: "adv:type-info-lg",
} as const;

/**
 * Grounds: the accent panels and quiet fill. Accent grounds carry the "light" class, which re-applies the
 * light theme inside them: everything placed on an accent stays black-on-colour, even in the dark theme.
 */
export type Ground = "green" | "blue" | "white" | "subtle";
export const ground: Record<Ground, string> = {
  green: "light adv:bg-light-green adv:text-on-accent adv:[--muted:var(--on-accent)]",
  blue: "light adv:bg-light-blue adv:text-on-accent adv:[--muted:var(--on-accent)]",
  white: "light adv:bg-white adv:text-on-accent adv:[--muted:var(--on-accent)]",
  subtle: "adv:bg-surface-subtle adv:text-ink",
};
