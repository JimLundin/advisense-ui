import * as React from "react";
import { Avatar as BaseAvatar } from "@base-ui/react/avatar";
import { cx, text } from "../recipes";

/* ---------- Avatar ---------- */

export interface AvatarProps {
  name: string;
  /** Portrait URL. Shown in black and white; initials show while it loads or if it fails. */
  src?: string;
  size?: "sm" | "md" | "lg";
}
const avatarSize = { sm: "adv:size-7", md: "adv:size-10", lg: "adv:size-16" } as const;

/** Round portrait for experts and authors; initials on the quiet neutral ground when there is no photo, so an avatar never adds a second accent to a view. */
export function Avatar({ name, src, size = "md" }: AvatarProps) {
  const initials = name.split(/\s+/).map((p) => p[0]).slice(0, 2).join("").toUpperCase();
  return (
    <BaseAvatar.Root aria-label={name} role="img"
      className={cx("adv:inline-grid adv:flex-none adv:select-none adv:place-items-center adv:overflow-hidden adv:rounded-full adv:align-middle", "adv:bg-surface-subtle adv:text-ink", text.fieldLabel, avatarSize[size])}>
      {src && <BaseAvatar.Image src={src} alt="" className="adv:size-full adv:object-cover adv:grayscale" />}
      <BaseAvatar.Fallback>{initials}</BaseAvatar.Fallback>
    </BaseAvatar.Root>
  );
}

/** Overlapping avatars (a team, the authors of a report). */
export function AvatarGroup({ children }: { children: React.ReactNode }) {
  return <div className="adv:flex adv:-space-x-2 adv:*:ring-2 adv:*:ring-surface">{children}</div>;
}

