import * as React from "react";
import { Collapsible as BaseCollapsible } from "@base-ui/react/collapsible";
import { cx, focusRingInset, motion, hoverQuiet, panelMotion, text, actionRow } from "../recipes";
import { own, type PartProps } from "../lock";
import { useReveal } from "../focus";
import { useStrings } from "../provider";
import { parseDiff, showHidden, type DiffLine } from "../diff";
import { Icon } from "./Icon";
import { Tag } from "./Tag";
import { Button } from "./Button";

export interface FileDiffProps extends PartProps {
  /** The change to one file, as unified diff text: what `git diff` prints for it, or the `patch` of a code host. */
  diff: string;
  /** The file's name. Needed only when the text does not have it (a `patch` starts at the first changed lines). */
  name?: string;
  /** The heading element of the file's name. Default "h3": inside a titled Section. The look does not change. */
  titleAs?: "h2" | "h3" | "h4";
  /** Whether the lines show from the start. Default true. */
  defaultOpen?: boolean;
  /** Whether the lines show, when the app decides it. */
  open?: boolean;
  /** Called when the header is pressed. */
  onOpenChange?: (open: boolean) => void;
  /** The file's own controls, at the end of the header: a "Reviewed" Checkbox, a small Button. */
  actions?: React.ReactNode;
}

/** A file with more lines than this shows the first ones and a button for the rest, so a page of long files stays quick. */
const MANY = 400;

const lineGround: Record<DiffLine["kind"], string> = { add: "adv:bg-diff-added", remove: "adv:bg-diff-removed", same: "", gap: "adv:bg-surface-subtle", note: "" };
/** The muted grey is too weak on the tint of a changed line. */
const numberInk = (kind: DiffLine["kind"]) => (kind === "add" || kind === "remove" ? "adv:text-ink" : "adv:text-ink-muted");
const strong: Partial<Record<DiffLine["kind"], string>> = { add: "adv:bg-diff-added-strong", remove: "adv:bg-diff-removed-strong" };
const numberCell = "adv:w-0 adv:select-none adv:px-2 adv:text-right adv:align-top adv:whitespace-nowrap";
const signCell = "adv:w-0 adv:px-1.5 adv:text-center adv:align-top";
/** Long lines go on below themselves: code is read without scrolling sideways, on a phone too. */
const codeCell = "adv:py-0 adv:pr-4 adv:align-top adv:whitespace-pre-wrap adv:wrap-anywhere adv:[tab-size:4]";

function Code({ line }: { line: DiffLine }) {
  if (!line.mark) return showHidden(line.text);
  const [start, end] = line.mark;
  return <>{showHidden(line.text.slice(0, start))}<span className={strong[line.kind]}>{showHidden(line.text.slice(start, end))}</span>{showHidden(line.text.slice(end))}</>;
}

/** A path breaks after a slash first, so that a name stays whole for as long as it can. */
function Folders({ path }: { path: string }) {
  return showHidden(path).split(/(?<=\/)/).map((part, i) => <React.Fragment key={i}>{part}<wbr /></React.Fragment>);
}

/** The lines of the file. Drawn once: opening, closing and the app's own renders leave them alone. */
const Lines = React.memo(function Lines({ lines, name }: { lines: DiffLine[]; name: string }) {
  const t = useStrings();
  return (
    <table aria-label={name} className="adv:w-full adv:border-separate adv:border-spacing-0 adv:type-code adv:text-ink">
      <thead className="adv:sr-only"><tr><th scope="col">{t.lineBefore}</th><th scope="col">{t.lineAfter}</th><th scope="col">{t.change}</th><th scope="col">{t.code}</th></tr></thead>
      <tbody>
        {lines.map((line, i) => line.kind === "gap" || line.kind === "note" ? (
          <tr key={i} className={lineGround[line.kind]}>
            <td className="adv:@max-regular:hidden" /><td /><td className={cx(signCell, text.muted)}>{line.kind === "gap" && <span aria-hidden>⋯</span>}</td>
            <td className={cx(codeCell, line.kind === "gap" && "adv:text-ink", line.kind === "note" && text.muted)}>{showHidden(line.text)}</td>
          </tr>
        ) : (
          <tr key={i} className={lineGround[line.kind]}>
            {/* With little room there is one column of numbers: the line's own, before the change if it is gone. */}
            <td className={cx(numberCell, "adv:@max-regular:hidden", numberInk(line.kind))}>{line.old}</td>
            <td className={cx(numberCell, numberInk(line.kind))}>{line.new ?? <span aria-hidden className="adv:@regular:hidden">{line.old}</span>}</td>
            <td className={signCell}>
              {line.kind !== "same" && <><span aria-hidden className="adv:select-none">{line.kind === "add" ? "+" : "−"}</span><span className="adv:sr-only">{line.kind === "add" ? t.added : t.removed}</span></>}
            </td>
            <td className={codeCell}><Code line={line} /></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
});

/**
 * The change to one file: its name, how many lines came and went, and the lines themselves, which the header folds
 * away. It reads and draws the text; fetching it, and the page around it, are the app's. Lines wrap, so nothing scrolls
 * sideways. Text it can't read as a diff is shown as it is, never left out.
 */
export function FileDiff({ diff, name: nameProp, titleAs: Title = "h3", defaultOpen = true, open, onOpenChange, actions, ...rest }: FileDiffProps) {
  const t = useStrings();
  const file = React.useMemo(() => parseDiff(diff), [diff]);
  const [all, setAll] = React.useState(false);
  const name = nameProp ?? file.name;
  const cut = name.lastIndexOf("/") + 1;
  const trigger = React.useRef<HTMLButtonElement>(null);
  const panel = useReveal<HTMLDivElement>(() => trigger.current?.click());
  const long = !all && file.lines.length > MANY;
  const shown = React.useMemo(() => (long ? file.lines.slice(0, MANY) : file.lines), [file, long]);
  const count = (n: number) => n.toLocaleString(t.locale);
  const kind = file.change === "changed" ? undefined : { new: t.fileNew, deleted: t.fileDeleted, renamed: t.fileRenamed }[file.change];
  const message = file.binary ? t.fileBinary : file.lines.length === 0 ? t.fileUnchanged : undefined;
  return (
    <BaseCollapsible.Root defaultOpen={defaultOpen} open={open} onOpenChange={onOpenChange && ((next) => onOpenChange(next))}
      className="adv:@container adv:relative adv:w-full adv:min-w-0 adv:overflow-clip adv:rounded-(--adv-shape-surface) adv:border adv:border-edge adv:border-t-(--adv-panel-top) adv:bg-panel adv:text-ink adv:shadow-(--adv-shadow-panel)" {...own(rest)}>
      <div className="adv:flex adv:flex-wrap adv:items-center adv:justify-end">
        <Title className="adv:m-0 adv:min-w-0 adv:flex-[1_1_16rem]">
          <BaseCollapsible.Trigger ref={trigger} className={cx(focusRingInset, motion, hoverQuiet, "adv:group adv:flex adv:min-h-(--adv-control-lg) adv:w-full adv:cursor-pointer adv:items-center adv:gap-2 adv:px-3 adv:py-2 adv:text-left")}>
            <span className="adv:flex adv:flex-none adv:transition-transform adv:duration-(--adv-duration-fast) adv:group-data-panel-open:rotate-90 adv:motion-reduce:transition-none"><Icon name="chevron_right" /></span>
            <span className="adv:flex adv:min-w-0 adv:flex-1 adv:flex-wrap adv:items-center adv:gap-x-3 adv:gap-y-1">
              <span className="adv:min-w-0 adv:type-code adv:wrap-anywhere">
                {file.from && file.from !== name && <span className={text.muted}><Folders path={file.from} /> → </span>}
                <span className={text.muted}><Folders path={name.slice(0, cut)} /></span><span className="adv:font-semibold">{showHidden(name.slice(cut))}</span>
              </span>
              {kind && <Tag>{kind}</Tag>}
            </span>
            {!file.binary && (
              <span className="adv:flex adv:flex-none adv:gap-1 adv:type-code">
                <span className="adv:bg-diff-added adv:px-1.5 adv:rounded-(--adv-shape-mark)"><span aria-hidden>+{count(file.added)}</span><span className="adv:sr-only">{t.linesAdded(file.added)}</span></span>
                <span className="adv:bg-diff-removed adv:px-1.5 adv:rounded-(--adv-shape-mark)"><span aria-hidden>−{count(file.removed)}</span><span className="adv:sr-only">{t.linesRemoved(file.removed)}</span></span>
              </span>
            )}
          </BaseCollapsible.Trigger>
        </Title>
        {actions && <div className={cx(actionRow, "adv:min-h-(--adv-control-md) adv:justify-end adv:px-3 adv:py-1 adv:pointer-coarse:has-[>button:not([aria-label])]:py-2")}>{actions}</div>}
      </div>
      <BaseCollapsible.Panel ref={panel} keepMounted className={cx(panelMotion, "adv:h-(--collapsible-panel-height)")}>
        <div className="adv:border-t adv:border-hairline adv:pb-1">
          {message ? <p className={cx(text.muted, "adv:m-0 adv:px-4 adv:py-3 adv:type-body-sm")}>{message}</p> : <Lines lines={shown} name={name} />}
          {long && <div className="adv:border-t adv:border-hairline adv:px-3 adv:py-2"><Button variant="ghost" size="sm" icon="unfold_more" onClick={() => setAll(true)}>{t.showAllLines(count(file.lines.length))}</Button></div>}
          {file.cutOff && !long && <p className="adv:m-0 adv:flex adv:items-center adv:gap-2 adv:border-t adv:border-hairline adv:px-4 adv:py-3 adv:type-body-sm"><Icon name="warning" />{t.fileCutOff}</p>}
        </div>
      </BaseCollapsible.Panel>
    </BaseCollapsible.Root>
  );
}
