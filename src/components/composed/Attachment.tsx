import * as React from "react";
import { cx, text, focusRing, titleLines, barFill, barTrack } from "../../recipes";
import { own, type PartProps } from "../../lock";
import { keepDates } from "../../content";
import { Anchor, useStrings } from "../../provider";
import { Button } from "../base/Button";
import { Icon } from "../base/Icon";

export interface AttachmentProps extends PartProps {
  /** File name with its ending, or the name of what goes along: "Contract-cloud.pdf". */
  name: string;
  /** One quiet line: the size, the kind, or who added it. */
  description?: string;
  /** Material Symbols name for what it is. Default "description", a document. */
  icon?: string;
  /** 0 to 100 while it is on its way. Leave it out when it has arrived. */
  progress?: number;
  /** Why it did not arrive. */
  error?: string;
  /** Address to open it at. */
  href?: string;
  /** Shows a remove button; called when it is pressed. */
  onRemove?: () => void;
  /** "outline" (default) draws a box as wide as its content, to stand with others in a row; "none" is a row without one, as wide as its place. */
  surface?: "outline" | "none";
}

/** One file that goes along with something: with a message, or in the list of a FileUpload. */
export function Attachment({ name, description, icon = "description", progress, error, href, onRemove, surface = "outline", ...rest }: AttachmentProps) {
  const t = useStrings();
  const label = "adv:truncate adv:type-body-sm adv:font-medium";
  return (
    <div className={cx("adv:relative adv:flex adv:min-w-0 adv:items-center adv:gap-3 adv:text-ink", surface === "none" ? "adv:w-full" : cx("adv:w-fit adv:max-w-[min(100%,20rem)] adv:rounded-(--adv-shape-item) adv:border adv:border-hairline adv:bg-panel adv:py-2 adv:pl-3", onRemove ? "adv:pr-1.5" : "adv:pr-4"))} {...own(rest)}>
      <Icon name={error ? "error" : icon} />
      <span className={titleLines}>
        {href ? <Anchor href={href} className={cx(label, focusRing, "adv:text-current adv:no-underline adv:after:absolute adv:after:inset-0 adv:hover:underline")}>{name}</Anchor> : <span className={label}>{name}</span>}
        {error ? <span role="alert" className={text.error}>{error}</span>
          : progress !== undefined ? <span role="progressbar" aria-label={name} aria-valuenow={progress} className={cx(barTrack, "adv:mt-1.5 adv:block adv:h-1 adv:min-w-24")}><span className={barFill} style={{ width: `${progress}%` }} /></span>
          : description && <span className={text.help}>{keepDates(description)}</span>}
      </span>
      {/* Above the link, which covers the whole box. */}
      {onRemove && <span className="adv:relative adv:flex-none"><Button variant="ghost" size="sm" icon="close" aria-label={t.remove(name)} onClick={onRemove} /></span>}
    </div>
  );
}
