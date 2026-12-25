import * as React from "react";
import { cx, text, longWords, quiet, plainEdge } from "../../recipes";
import { own, type PartProps } from "../../lock";
import { useStrings } from "../../provider";
import { Button } from "../base/Button";

/* ---------- Code ---------- */

/** A name, a value or a command inside a line of text. */
export function Code({ children, ...rest }: PartProps & { children: string }) {
  return <code className="adv:rounded-(--adv-shape-mark) adv:bg-surface-subtle adv:px-1 adv:py-0.5 adv:type-code adv:wrap-anywhere" {...own(rest)}>{children}</code>;
}

/* ---------- Copy button ---------- */

export interface CopyButtonProps extends PartProps {
  /** What is copied. A function is called on the press, for a text that is long to put together. */
  value: string | (() => string);
  /** Accessible name. Say what is copied when there are several on a page: "Copy the answer". Default: the provider's "Copy". */
  label?: string;
}

/** Copies a text, and shows for two seconds that it did. */
export function CopyButton({ value, label, ...rest }: CopyButtonProps) {
  const t = useStrings();
  const [result, setResult] = React.useState<"copied" | "failed" | undefined>();
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  React.useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    let next: "copied" | "failed" = "copied";
    try { await navigator.clipboard.writeText(typeof value === "function" ? value() : value); } catch { next = "failed"; }
    clearTimeout(timer.current);
    setResult(next);
    timer.current = setTimeout(() => setResult(undefined), 2000);
  };
  return (
    <span data-adv-small="button" className={cx(quiet("sm", true), "adv:flex adv:flex-none")}>
      <span className={cx(plainEdge, "adv:flex")}><Button {...own(rest)} variant="ghost" size="sm" icon={result === "copied" ? "check" : result === "failed" ? "error" : "content_copy"} aria-label={label ?? t.copy} onClick={() => void copy()} /></span>
      <span role="status" className="adv:sr-only">{result && t[result === "copied" ? "copied" : "copyFailed"]}</span>
    </span>
  );
}

/* ---------- Code block ---------- */

export interface CodeBlockProps extends PartProps {
  /** The text, as it is: code, a command, what a program answered. */
  code: string;
  /** What it is, above it: a file name, a language, "Answer". */
  title?: string;
  /** How many lines show before a button for the rest. Default 16. */
  lines?: number;
}

/** Text from a machine, in the code typeface with its line breaks kept. Long lines go on below themselves, so nothing scrolls sideways. */
export function CodeBlock({ code, title, lines: most = 16, ...rest }: CodeBlockProps) {
  const t = useStrings();
  const [all, setAll] = React.useState(false);
  const lines = React.useMemo(() => code.replace(/\n$/, "").split("\n"), [code]);
  /* A button that hides one or two lines takes more room than they do. */
  const cut = !all && lines.length > most + 2;
  const copy = <CopyButton value={code} label={title ? t.copyNamed(title) : undefined} />;
  return (
    <div className="adv:w-full adv:min-w-0 adv:rounded-(--adv-shape-item) adv:bg-surface-subtle adv:text-ink adv:[--adv-muted:var(--adv-ink)]" {...own(rest)}>
      {title && <div className="adv:flex adv:items-center adv:justify-between adv:gap-3 adv:pt-1 adv:pr-1 adv:pl-4"><span className={cx(text.fieldLabel, longWords, "adv:min-w-0")}>{title}</span>{copy}</div>}
      <div className="adv:flex adv:items-start adv:gap-2">
        <pre className={cx("adv:m-0 adv:min-w-0 adv:flex-1 adv:pr-4 adv:pl-4 adv:type-code adv:whitespace-pre-wrap adv:wrap-anywhere adv:[tab-size:4]", title ? "adv:pt-1 adv:pb-3" : "adv:py-3")}><code>{(cut ? lines.slice(0, most) : lines).join("\n")}</code></pre>
        {!title && <span className="adv:pt-1.5 adv:pr-1 adv:pointer-coarse:pt-0">{copy}</span>}
      </div>
      {cut && <div className="adv:px-1 adv:pb-1"><Button variant="ghost" size="sm" icon="unfold_more" onClick={() => setAll(true)}>{t.showAllLines(lines.length.toLocaleString(t.locale))}</Button></div>}
    </div>
  );
}
