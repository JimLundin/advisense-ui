import * as React from "react";
import { cx, text } from "../../recipes";
import { own, type PartProps } from "../../lock";
import { TextBoxContext, type TextBox } from "../../contexts";
import { clock } from "../../format";
import { useStrings } from "../../provider";
import { Button } from "../base/Button";
import { Icon } from "../base/Icon";

export interface DictationProps extends PartProps {
  /** Start recording. Return the promise of the microphone: it is done when recording has begun. If it fails, the person is told why (blocked, none found, or did not start). */
  onStart: () => PromiseLike<unknown>;
  /** Stop recording, and return a promise of what was said, as text. Keep the recording until this has worked: if it fails, "Try again" calls it once more. */
  onStop: () => PromiseLike<string>;
  /** Stop recording and throw it away. Also called when the control leaves the page while it is in use, so the microphone is never left on. */
  onDiscard: () => void;
  /** How loud it is now, from 0 to 1. Read ten times a second while recording, for the moving line that shows the microphone hears something. Without it the word "Listening" stands there. */
  getLevel?: () => number;
  /** The longest recording, in seconds. It is shown beside the time, and then the recording stops as if "Done" was pressed. */
  maxSeconds?: number;
}

type Problem = "blocked" | "missing" | "notStarted" | "notWritten" | "nothingHeard";
type Phase = { at: "ready"; said?: string } | { at: "starting" | "listening" | "writing" } | { at: "problem"; what: Problem };

/** Why the microphone did not start, from the names browsers give to these errors. */
const reason = (error: unknown): Problem => {
  const name = (error as { name?: unknown } | undefined)?.name;
  return name === "NotAllowedError" || name === "SecurityError" ? "blocked" : name === "NotFoundError" ? "missing" : "notStarted";
};

/** Wide enough for the widest box; what doesn't fit is cut off at the start. */
const BARS = 240;

/** The line that moves with the voice, newest at the right, and the time. It keeps its own state, so ten changes a second stay in here. */
function Listening({ words, getLevel, maxSeconds, onEnd }: Pick<DictationProps, "getLevel" | "maxSeconds"> & { words: string; onEnd: () => void }) {
  const [now, setNow] = React.useState<{ seconds: number; levels: number[] }>({ seconds: 0, levels: [] });
  const latest = React.useRef({ getLevel, maxSeconds, onEnd });
  latest.current = { getLevel, maxSeconds, onEnd };
  React.useEffect(() => {
    const began = Date.now();
    /* A line that runs is movement. With less of it asked for, it takes one step a second. */
    const every = matchMedia("(prefers-reduced-motion: reduce)").matches ? 1000 : 100;
    const timer = setInterval(() => {
      const { getLevel: read, maxSeconds: most, onEnd: end } = latest.current;
      const seconds = Math.floor((Date.now() - began) / 1000);
      if (most !== undefined && seconds >= most) { clearInterval(timer); end(); return; }
      const level = Math.min(1, Math.max(0, read?.() || 0));
      setNow(({ levels }) => ({ seconds, levels: [...levels, level].slice(-BARS) }));
    }, every);
    return () => clearInterval(timer);
  }, []);
  return (
    <>
      {getLevel ? (
        <span aria-hidden className="adv:flex adv:h-6 adv:min-w-0 adv:flex-1 adv:items-center adv:justify-end adv:gap-0.5 adv:overflow-hidden">
          {Array.from({ length: BARS }, (_, i) => now.levels[now.levels.length - BARS + i] ?? 0).map((level, i) => (
            <span key={i} className="adv:w-0.75 adv:flex-none adv:rounded-full adv:bg-chosen adv:fc-mark" style={{ height: `${Math.round(12 + level * 88)}%` }} />
          ))}
        </span>
      ) : <span aria-hidden className={cx(text.muted, "adv:min-w-0 adv:flex-1 adv:truncate adv:type-body-sm")}>{words}</span>}
      {/* One line high: where there is no room for the most it takes, that goes to a second line, out of sight. */}
      <span role="timer" className={cx(text.meta, "adv:h-[1lh] adv:min-w-min adv:overflow-hidden adv:tabular-nums")}><span className="adv:whitespace-nowrap">{clock(now.seconds)}</span>{maxSeconds !== undefined && <> <span className="adv:whitespace-nowrap">/ {clock(maxSeconds)}</span></>}</span>
    </>
  );
}

/** Adds text where the cursor is, or at the end of a box nobody has been in. A selection stays: speaking never replaces what is written. */
function write(box: HTMLTextAreaElement, said: string, visited: boolean, takeFocus: boolean) {
  const at = visited ? box.selectionEnd : box.value.length;
  const before = box.value.slice(0, at), after = box.value.slice(at);
  const words = `${/[^\s([{"“‘]$/.test(before) ? " " : ""}${said}${/^[^\s.,;:!?)\]}"”’]/.test(after) ? " " : ""}`;
  if (takeFocus) {
    box.focus({ preventScroll: true });
    box.setSelectionRange(at, at);
    /* The one way that Undo knows of. Browsers without it get the text the other way. */
    if (document.execCommand?.("insertText", false, words)) return;
  }
  box.setRangeText(words, at, at, "end");
  box.dispatchEvent(new Event("input", { bubbles: true }));
}

function useTextBox(): TextBox {
  const place = React.useContext(TextBoxContext);
  if (!place) throw new Error("Dictation goes in the `actions` of a Textarea or the `actionsAfter` of a MessageBar.");
  return place;
}

/**
 * Speaking instead of typing: a microphone button in the box it writes in. It shows that it listens, for how long and how
 * loud, then adds what was said at the cursor. It never replaces what is written and sends nothing. The app
 * records and turns speech into text; this shows how far it has come. Put it in the `actions` of a Textarea or the `actionsAfter` of a MessageBar.
 */
export function Dictation({ onStart, onStop, onDiscard, getLevel, maxSeconds, ...rest }: DictationProps) {
  const { dictation: t, dismiss } = useStrings();
  const { box, off, onDictation } = useTextBox();
  const [phase, setPhase] = React.useState<Phase>({ at: "ready" });
  const root = React.useRef<HTMLDivElement>(null);
  const main = React.useRef<HTMLButtonElement>(null);
  const visited = React.useRef(false);
  /* An answer that comes after the recording was thrown away belongs to nobody. */
  const round = React.useRef(0);
  /* Whether the app holds a recording, for the moment this leaves the page. */
  const held = React.useRef(false);
  const latest = React.useRef({ onDiscard, onDictation });
  latest.current = { onDiscard, onDictation };

  const go = (next: Phase) => {
    /* The box first, so that it is there again when the text comes. */
    onDictation(next.at === "problem" ? "problem" : next.at === "listening" || next.at === "writing" ? "busy" : "ready");
    setPhase(next);
  };
  const start = async () => {
    const mine = ++round.current;
    held.current = true;
    go({ at: "starting" });
    try { await onStart(); } catch (error) {
      if (mine === round.current) { held.current = false; go({ at: "problem", what: reason(error) }); }
      return;
    }
    if (mine === round.current) go({ at: "listening" });
  };
  const stop = async () => {
    const mine = ++round.current;
    go({ at: "writing" });
    let said: string;
    try { said = (await onStop()).trim(); } catch {
      if (mine === round.current) go({ at: "problem", what: "notWritten" });
      return;
    }
    if (mine !== round.current) return;
    held.current = false;
    go(said ? { at: "ready", said } : { at: "problem", what: "nothingHeard" });
  };
  const discard = () => {
    round.current++;
    if (held.current) onDiscard();
    held.current = false;
    go({ at: "ready" });
    main.current?.focus({ preventScroll: true });
  };

  React.useEffect(() => {
    const el = box.current;
    const visit = () => { visited.current = true; };
    if (el && el === document.activeElement) visit();
    el?.addEventListener("focus", visit);
    return () => el?.removeEventListener("focus", visit);
  }, [box]);
  React.useEffect(() => () => {
    round.current++;
    if (held.current) latest.current.onDiscard();
    held.current = false;
    latest.current.onDictation("ready");
  }, []);
  React.useEffect(() => {
    if (phase.at !== "ready" || !phase.said || !box.current) return;
    const active = document.activeElement;
    /* The next thing is to read it and put a word right. On a touch screen that would open the keyboard over it, so there the person decides. */
    const near = !active || active === document.body || active === box.current || root.current?.contains(active) === true;
    write(box.current, phase.said, visited.current, near && matchMedia("(pointer: fine)").matches);
    visited.current = true;
  }, [phase, box]);

  const busy = phase.at === "listening" || phase.at === "writing";
  const problem = phase.at === "problem" ? phase.what : undefined;
  /* What to do about it, or what is not lost. It shows where the row has room for it, so the row never gets taller. */
  const hint = problem === "blocked" ? t.allow : problem === "notWritten" ? t.kept : undefined;
  const again = problem === "notWritten" ? stop : start;
  return (
    <div ref={root} data-adv-dictation={phase.at} className={cx("adv:flex adv:items-center adv:gap-2",
      busy || problem ? "adv:@container adv:min-h-(--adv-control-md) adv:min-w-0 adv:flex-[1_1_12rem] adv:pointer-coarse:min-h-(--adv-control-lg)" : "adv:ml-auto adv:flex-none")} {...own(rest)}>
      {(busy || problem) && <Button variant="ghost" icon="close" aria-label={busy || problem === "notWritten" ? t.discard : dismiss} onClick={discard} />}
      {phase.at === "listening" && <Listening words={t.listening} getLevel={getLevel} maxSeconds={maxSeconds} onEnd={() => void stop()} />}
      {phase.at === "writing" && <span className={cx(text.muted, "adv:min-w-0 adv:flex-1 adv:type-body-sm")}>{t.writing}</span>}
      {problem && (
        <p role="alert" className={cx(text.error, "adv:flex adv:min-w-0 adv:flex-1 adv:items-center adv:gap-1.5")}>
          <span className="adv:flex adv:flex-none"><Icon name={problem === "blocked" || problem === "missing" ? "mic_off" : "error"} size={16} /></span>
          <span className="adv:min-w-0">{t[problem]}{hint && <span className="adv:sr-only adv:@regular:not-sr-only"> {hint}</span>}</span>
        </p>
      )}
      {/* One button all the way, so the focus stays on it from the first press to the last. */}
      {phase.at === "listening" ? <Button key="main" ref={main} icon="check" onClick={() => void stop()}>{t.done}</Button>
        : problem ? <Button key="main" ref={main} variant="secondary" onClick={() => void again()}>{t.again}</Button>
        : <Button key="main" ref={main} variant="ghost" icon="mic" aria-label={t.start} disabled={off} loading={phase.at !== "ready"} onClick={() => void start()} />}
      <span role="status" className="adv:sr-only">{phase.at === "listening" ? t.listening : phase.at === "writing" ? t.writing : phase.at === "ready" && phase.said ? t.added : ""}</span>
    </div>
  );
}
