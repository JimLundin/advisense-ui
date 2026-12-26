import * as React from "react";
import { Avatar as BaseAvatar } from "@base-ui/react/avatar";
import { cx, focusRing, text, touchTarget } from "../../recipes";
import { own, type Locked, type PartProps } from "../../lock";

/* ---------- Avatar ---------- */

export interface AvatarProps extends Locked<Omit<React.HTMLAttributes<HTMLSpanElement>, "children">> {
  /** Full name: the accessible name, and the source of the initials. */
  name: string;
  /** Portrait URL. Shown in black and white; initials show while it loads or if it fails. */
  src?: string;
  /** Diameter. Default "md". */
  size?: "sm" | "md" | "lg";
}
const avatarSize = { sm: "adv:size-7", md: "adv:size-10", lg: "adv:size-16" } as const;

/** Round portrait for experts and authors; initials on the quiet neutral ground when there is no photo, so an avatar never adds a second accent to a view. */
export const Avatar = React.forwardRef<HTMLSpanElement, AvatarProps>(function Avatar({ name, src, size = "md", ...rest }, ref) {
  const initials = name.split(/\s+/).map((p) => p[0]).slice(0, 2).join("").toUpperCase();
  const portrait = { role: "img", "aria-label": name };
  const drawn = <>
    {src && <BaseAvatar.Image src={src} alt="" className="adv:size-full adv:object-cover adv:grayscale" />}
    <BaseAvatar.Fallback>{initials}</BaseAvatar.Fallback>
  </>;
  return (
    <BaseAvatar.Root ref={ref} {...(rest.role ? {} : portrait)} data-adv-small="button" data-adv-size={size}
      className={cx("adv:flex-none adv:select-none adv:align-middle", rest.role ? cx("adv:inline-block adv:cursor-pointer adv:rounded-full", touchTarget) : "adv:inline-grid adv:place-items-center adv:overflow-hidden adv:rounded-full", "adv:bg-surface-subtle adv:text-ink", text.fieldLabel, focusRing, avatarSize[size])} {...own(rest)}>
      {/* As a button, it is a button with the portrait in it, and has its name from there: the initials alone don't name it. The portrait is cut round here, and not by the button, whose press area is larger on a touch screen. */}
      {rest.role ? <span {...portrait} className="adv:grid adv:size-full adv:place-items-center adv:overflow-hidden adv:rounded-full">{drawn}</span> : drawn}
    </BaseAvatar.Root>
  );
});

/** Overlapping avatars (a team, the authors of a report). */
export function AvatarGroup({ children, ...rest }: PartProps & { children: React.ReactNode }) {
  return <div className="adv:flex adv:*:not-ends:-mr-2 adv:has-[>[data-adv-size=sm]]:*:not-ends:-mr-1 adv:*:ring-2 adv:*:ring-surface" {...own(rest)}>{children}</div>;
}
