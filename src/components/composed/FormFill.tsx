import * as React from "react";
import { createPortal, flushSync } from "react-dom";
import { cx, writeRing, text as type } from "../../recipes";
import { FooterPlaceContext, InBarContext, OverlayFrameContext, TextBoxContext, type DictationState } from "../../contexts";
import { FillPlaceContext, FormControlsContext, type FillAnswer, type FillHandler, type FormControls, type Recorder } from "../../filling";
import { sendsNow, useKeyboardRoom, useLayout, useMergedRef, useWordsOver } from "../../hooks";
import { arrive, useMorph } from "../../motion";
import { useRegisterBar } from "../../presence";
import { useStrings } from "../../provider";
import { Button } from "../base/Button";
import { Icon } from "../base/Icon";
import { Textarea } from "../base/Input";
import { Dictation } from "./Dictation";
import { overlayAction } from "./OverlayParts";

/*
 * What fills in a Form from words. It is not one of the fields but floats over them, at the foot of the screen, and is one thing in several
 * shapes: a pill with a way to write and one to talk, the box they open, and what came of it. While it works, light goes over the whole form.
 * Not exported: every Form has it.
 */

type Field = ReturnType<FormControls["fields"]>[number];
/** What one answer changed, so that it can be taken back. */
interface Round { text: string; changes: { field: Field; before: unknown }[] }
type State = { at: "ready"; message?: string; word?: string } | { at: "working" } | { at: "failed" };

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** Puts an answer into the form: what changed, and the labels of what the fields could not hold. */
function put(controls: FormControls, asked: Field[], values: Record<string, unknown>) {
  const changes: Round["changes"] = [], leftOut: string[] = [];
  /* The form as it is now: the person can have gone on meanwhile, or left a step. */
  const now = new Map(controls.fields().map((field) => [field.entry, field]));
  for (const field of asked) {
    if (!Object.prototype.hasOwnProperty.call(values, field.info.name)) continue;
    const value = values[field.info.name], current = now.get(field.entry);
    /* What they changed while the answer was on its way is theirs. */
    if (!current || !same(current.info.value, field.info.value) || same(value, field.info.value)) continue;
    if (!controls.write(field.entry, value)) leftOut.push(field.info.label);
    else if (!same(field.entry.current.control.read(), field.info.value)) changes.push({ field, before: field.info.value });
  }
  controls.mark(changes.map(({ field }) => field.entry.current.mark));
  return { changes, leftOut };
}

export function FormFill({ form, controls, onFill, createRecorder }: { form: { current: HTMLFormElement | null }; controls: FormControls; onFill: FillHandler; createRecorder?: () => Recorder | undefined }) {
  const { fill: t, stop, close } = useStrings();
  const [value, setValue] = React.useState("");
  const [state, setState] = React.useState<State>({ at: "ready" });
  const [rounds, setRounds] = React.useState<Round[]>([]);
  /* Made once, as soon as the app has one: it can come later than the form, and holds a recording between two renders. */
  const made = React.useRef<{ recorder: Recorder | undefined } | undefined>(undefined);
  if (!made.current && createRecorder) made.current = { recorder: createRecorder() };
  const recorder = made.current?.recorder;
  const [open, setOpen] = React.useState<"write" | "talk" | undefined>(undefined);
  const root = React.useRef<HTMLDivElement>(null), byWriting = React.useRef<HTMLButtonElement>(null), byTalking = React.useRef<HTMLButtonElement>(null), halting = React.useRef<HTMLButtonElement>(null);
  const box = React.useRef<HTMLTextAreaElement>(null);
  const work = React.useRef<AbortController | undefined>(undefined);
  const earlier = React.useRef<{ text: string; message?: string }[]>([]);
  const [speech, setSpeech] = React.useState<DictationState>("ready");
  /* A recording takes the place of an empty box, and stands under one with text in it. */
  const [covers, setCovers] = React.useState(false);
  const taken = speech !== "ready";
  const working = state.at === "working";
  /* In a low window there is width enough beside the words, and no height to spare. */
  const wordsOver = useWordsOver(box, value, !open || taken || matchMedia("(max-height: 480px)").matches);
  /* The part of the form that is in sight: the light goes over that. */
  const light = React.useRef<React.CSSProperties>({});
  React.useEffect(() => () => work.current?.abort(), []);
  const inFrame = React.useContext(OverlayFrameContext);
  /* In a dialog its place is the row of buttons, wherever in the dialog the form is. */
  const row = React.useContext(FooterPlaceContext)?.el;
  const lifted = useOverBar(form, root);
  usePush(root, row, open !== undefined);
  useRegisterBar(root, !row && !inFrame);
  const dockRef = useMergedRef<HTMLDivElement>(root, useKeyboardRoom<HTMLDivElement>());
  const surface = useMorph<HTMLDivElement>(working ? "working" : open ? (taken && covers ? "talk" : "write") : rounds.length ? "done" : "rest");

  /* Someone who goes on to a field sees it: the box makes way, with what is written in it. A recording goes on. In time for the very next press. */
  useLayout(() => {
    /* From the row of a dialog it can go to a button beside it, which need not be in the form. */
    const around = row ? document : form.current;
    if (!open || taken || !around) return;
    const away = (event: Event) => { if (!root.current?.contains(event.target as Node)) setOpen(undefined); };
    around.addEventListener("focusin", away);
    return () => around.removeEventListener("focusin", away);
  }, [form, open, taken, row]);

  /** Changes its shape. If the focus was in the old one, it goes to the same place in the new one. */
  const shape = (change: () => void, next: () => HTMLElement | null) => {
    const inside = root.current?.contains(document.activeElement);
    flushSync(change);
    if (inside) next()?.focus({ preventScroll: true });
  };
  const show = (how: "write" | "talk") => {
    /* Within the press: a phone opens its keyboard only then. A Dictation takes the focus itself. */
    flushSync(() => setOpen(how));
    /* There the browser may scroll too: the box has to be above the keyboard. */
    if (how === "write") box.current?.focus({ preventScroll: matchMedia("(pointer: fine)").matches });
  };
  /* What is written stays for the next time. */
  const hide = () => { const from = open; shape(() => setOpen(undefined), () => (from === "talk" ? byTalking.current : null) ?? byWriting.current); };
  /* Something went wrong, or the AI asks: the box again. On a touch screen without the focus, which would open the keyboard. */
  const again = (next: State) => shape(() => { setState(next); setOpen("write"); }, () => (matchMedia("(pointer: fine)").matches ? box.current : null));

  /* Not within an effect (a Dictation calls from one): the new shape is drawn at once. */
  const start = async (words: string) => {
    const text = words.trim();
    if (!text || work.current) return;
    const mine = work.current = new AbortController();
    const asked = controls.fields();
    const area = inFrame ? form.current?.querySelector("[data-adv-dialog-middle]") : form.current;
    if (area) {
      const { top, bottom } = area.getBoundingClientRect(), from = Math.max(0, top), to = Math.min(innerHeight, bottom);
      light.current = { "--adv-light-top": `${from - top + area.scrollTop}px`, "--adv-light-height": `${Math.max(0, to - from)}px` } as React.CSSProperties;
    }
    /* The box makes way, so that one sees the form being filled in. */
    shape(() => { setState({ at: "working" }); setOpen(undefined); setSpeech("ready"); }, () => halting.current);
    let answer: FillAnswer;
    try { answer = await onFill({ text, fields: asked.map((field) => field.info), earlier: [...earlier.current], signal: mine.signal }); } catch {
      if (work.current === mine) { work.current = undefined; again({ at: "failed" }); }
      return;
    }
    if (work.current !== mine) return;
    work.current = undefined;
    const word = typeof answer?.message === "string" ? answer.message.trim() : "";
    const before = new Set(form.current?.querySelectorAll("[data-adv-filled]"));
    const { changes, leftOut } = put(controls, asked, typeof answer?.values === "object" && answer.values ? answer.values : {});
    earlier.current.push({ text, ...(word && { message: word }) });
    setValue("");
    const next: State = { at: "ready", message: [changes.length ? t.filled(changes.length) : !word && !leftOut.length && t.nothing, leftOut.length > 0 && t.leftOut(leftOut)].filter(Boolean).join(" "), word };
    if (changes.length) setRounds((all) => [...all, { text, changes }]);
    if (changes.length && !word && !leftOut.length) shape(() => setState(next), () => byWriting.current);
    else again(next);
    arrive([...form.current?.querySelectorAll("[data-adv-filled]") ?? []].filter((mark) => !before.has(mark)));
  };
  const halt = () => { work.current?.abort(); work.current = undefined; again({ at: "ready" }); };
  const undo = () => {
    const last = rounds[rounds.length - 1];
    /* Only what still has its mark: what the person changed after that stays. */
    const theirs = ({ field }: Round["changes"][number]) => !controls.has(field.entry) || !controls.marked(field.entry.current.mark);
    const back = last.changes.filter((change) => !theirs(change)), left = rounds.slice(0, -1);
    const still = left.flatMap((round) => round.changes.filter((change) => !theirs(change)).map(({ field }) => field.entry.current.mark));
    controls.unmark();
    for (const { field, before } of back) controls.write(field.entry, before);
    controls.mark(still);
    earlier.current.pop();
    setValue((begun) => begun.trim() ? begun : last.text);
    shape(() => { setRounds(left); setState({ at: "ready", message: t.undone }); }, () => (open ? box.current : byWriting.current));
  };

  const ready = value.trim() !== "";
  const said = state.at === "failed" ? t.failed : state.at === "ready" ? state.message : undefined;
  const word = state.at === "ready" ? state.word : undefined;
  const label = word ? t.reply : rounds.length ? t.more : t.label;
  const undoing = rounds.length > 0 && <Button variant="ghost" onClick={undo}>{t.undo}</Button>;
  const dock = (
    <div ref={dockRef} data-adv-form-fill={working ? "working" : open ? state.at : "closed"} data-lifted={lifted ? "" : undefined} data-over={row && open ? "" : undefined}
      className={cx("adv:pointer-events-none adv:flex adv:screen-only", row
      ? overlayAction
      : cx("adv:z-(--adv-layer-bar) adv:order-last adv:min-h-12 adv:flex-none adv:items-end adv:justify-end adv:@container", inFrame
        ? "adv:relative adv:mx-6 adv:mb-6"
        : "adv:sticky adv:bottom-[calc(max(var(--adv-shell-bottom,0px)+var(--adv-shell-safe-bottom,var(--adv-safe-bottom))*var(--adv-fill-safe,1)+var(--adv-fill-lift,0px),var(--adv-under,0px))+--spacing(2))] adv:data-lifted:mt-[calc(var(--adv-fill-over,0px)*-1-var(--adv-fill-tall,--spacing(12))---spacing(6))] adv:data-lifted:mb-(--adv-fill-over)"))}>
      <FormControlsContext.Provider value={null}><FillPlaceContext.Provider value={null}>
        <div ref={surface} role="group" aria-label={t.open} className={cx(writeRing, "adv:[--adv-write-line:transparent] adv:[--adv-write-line-on:transparent] adv:[--adv-write:transparent] adv:[--adv-write-ring:0px]", "adv:pointer-events-auto adv:flex-none adv:rounded-(--adv-shape-bar) adv:bg-float adv:glass adv:light-edge adv:shadow-(--adv-shadow-bar) adv:type-body-ui adv:text-ink", row && "adv:z-(--adv-layer-bar) adv:max-w-full", row && open && "adv:w-full", "adv:relative")} data-working={working ? "" : undefined}>
          {working ? (
            <div key="working" className={row ? inRow : pill}>
              <span className="adv:flex adv:items-center adv:gap-2 adv:pl-3"><Icon name="auto_awesome" />{t.working}</span>
              <Button ref={halting} variant="ghost" icon="stop" aria-label={stop} onClick={halt} />
            </div>
          ) : !open ? (
            <div key="closed" className={row ? inRow : pill}>
              <Button ref={byWriting} variant="ghost" icon="auto_awesome" aria-expanded={false} aria-label={rounds.length ? t.change : undefined} onClick={() => show("write")}>{rounds.length ? t.count(rounds[rounds.length - 1].changes.length) : t.open}</Button>
              {undoing}
              {recorder && <Button ref={byTalking} variant="ghost" icon="mic" aria-label={t.talk} onClick={() => show("talk")} />}
            </div>
          ) : (
            <div key="open" className={cx("adv:flex adv:flex-col adv:p-1", !row && "adv:w-[min(100cqw,--spacing(130))]")} onKeyDown={(event) => {
              /* Escape closes the box, not the dialog around it. */
              if (event.key !== "Escape" || event.nativeEvent.isComposing) return;
              event.stopPropagation();
              hide();
            }}>
              {!(taken && covers) && (said || word) && (
              <div className="adv:flex adv:min-w-0 adv:items-center adv:gap-2 adv:pl-3">
                <p className={cx("adv:min-w-0 adv:flex-1 adv:py-2", state.at === "failed" ? type.error : type.help)}>
                  {said}
                  {/* What the AI says to the person stands out from what we say about it. */}
                  {word && <span className={cx("adv:type-body-ui adv:text-ink", said && "adv:block")}>{word}</span>}
                </p>
                {!taken && undoing}
              </div>
            )}
            {/* One line, as the box of a conversation, and it grows as that does. */}
            <div data-adv-write-row className={cx("adv:flex adv:min-w-0 adv:items-end adv:gap-1", (taken || wordsOver) && "adv:flex-wrap")}>
              {!taken && <Button variant="ghost" icon="close" aria-label={close} onClick={hide} />}
              <div className={cx("adv:min-w-11", wordsOver ? "adv:[--adv-write-side:--spacing(3)]" : "adv:[--adv-write-side:--spacing(1)]", taken ? (covers ? "adv:hidden" : "adv:flex-[1_0_100%]") : wordsOver ? "adv:-order-1 adv:flex-[1_0_100%]" : "adv:flex-1")}>
                <InBarContext.Provider value>
                  <Textarea ref={box} rows={1} aria-label={label} placeholder={label} value={value} onChange={(e) => setValue(e.target.value)}
                    onKeyDown={(event) => { if (!sendsNow(event)) return; event.preventDefault(); void start(value); }} />
                </InBarContext.Provider>
              </div>
              {wordsOver && <span className="adv:flex-1" />}
              {recorder && (
                <TextBoxContext.Provider value={{ box, off: false, begins: open === "talk", onDiscarded: () => { if (open === "talk" && !box.current?.value) hide(); }, onSaid: (words) => queueMicrotask(() => void start(words)), onDictation: (next) => { if (next !== "ready" && !taken) setCovers(!box.current?.value); setSpeech(next); } }}><Dictation {...recorder} /></TextBoxContext.Provider>
              )}
              {!taken && <Button key="main" icon="arrow_upward" aria-label={t.start} disabled={!ready} onClick={() => void start(value)} />}
            </div>
          </div>
          )}
        </div>
      </FillPlaceContext.Provider></FormControlsContext.Provider>
      <p role="status" className="adv:sr-only">{working ? t.working : [said, word].filter(Boolean).join(" ")}</p>
    </div>
  );
  return (
    <>
      {working && <span aria-hidden style={light.current} className="adv:pointer-events-none adv:absolute adv:-inset-x-4 adv:top-(--adv-light-top) adv:h-(--adv-light-height) adv:z-(--adv-layer-raised) adv:light-passing adv:screen-only" />}
      {/* On a page it is first in the form for a keyboard and a screen reader, and floats at the right over what scrolls by. It has its room at the end of the form, and more when it opens, so that the last field can be reached.
          In a dialog it stands just above the buttons at the foot, at the right: it covers no field, and does not look like one. In a dialog without a footer it has the foot to itself. */}
      {row ? createPortal(dock, row) : dock}
    </>
  );
}

const pill = "adv:flex adv:h-12 adv:w-max adv:max-w-[100cqw] adv:items-center adv:gap-1 adv:p-1";

/** Beside the buttons of a dialog it is as high as they are. */
const inRow = "adv:flex adv:max-w-full adv:items-center";

/** What it keeps clear of, as in its classes (--spacing(2)). */
const GAP = 8;

/** Tells the Form how high the bar with its buttons stands at the foot of the screen, if it does: this floats over it, and what gets the focus keeps clear of both. */
function useOverBar(around: { current: HTMLFormElement | null }, dock: { current: HTMLElement | null }): boolean {
  const [lifted, setLifted] = React.useState(false);
  useLayout(() => {
    const form = around.current;
    if (!form) return;
    const look = () => {
      const bar = form.querySelector<HTMLElement>("[data-adv-action-bar]");
      const up = bar && getComputedStyle(bar).position === "sticky" ? bar.offsetHeight + (parseFloat(getComputedStyle(bar).bottom) || 0) : 0;
      form.style.setProperty("--adv-fill-lift", up ? `calc(${up}px - var(--adv-shell-bottom, 0px))` : "0px");
      form.style.setProperty("--adv-fill-safe", up ? "0" : "1");
      const tall = dock.current?.offsetHeight ?? 0;
      form.style.setProperty("--adv-fill-tall", `${tall}px`);
      form.style.setProperty("--adv-fill-room", `${up ? tall + GAP : 0}px`);
      /* At the end of the page both stand where they belong, this above the bar by as much as before. */
      form.style.setProperty("--adv-fill-over", `${up ? bar!.offsetHeight + GAP : 0}px`);
      setLifted(up > 0);
    };
    look();
    const size = new ResizeObserver(look);
    size.observe(form);
    if (dock.current) size.observe(dock.current);
    return () => { size.disconnect(); for (const name of ["lift", "safe", "tall", "room", "over"]) form.style.removeProperty(`--adv-fill-${name}`); };
  }, [around, dock]);
  return lifted;
}

/** What scrolls around an element: the nearest part that does, or the page. */
function scrollerOf(el: Element | null | undefined): Element | null {
  for (let up = el?.parentElement; up && up !== document.body; up = up.parentElement) if (/auto|scroll/.test(getComputedStyle(up).overflowY) && up.scrollHeight > up.clientHeight) return up;
  return document.scrollingElement;
}

/**
 * The open box has a place of its own, and what is above it moves up by as much, as a conversation does over a keyboard. In a dialog the
 * fields have less room then: what was last in sight stays so. On a page the form becomes longer, which shows only at its end. When
 * someone goes on to a field, nothing moves back: it would move away from under the finger.
 */
function usePush(dock: { current: HTMLElement | null }, row: HTMLElement | null | undefined, open: boolean): void {
  const now = React.useRef(open);
  now.current = open;
  useLayout(() => {
    const el = dock.current, fields = el?.closest("[role=dialog], [role=alertdialog]")?.querySelector("[data-adv-dialog-body]");
    const looked = fields ?? el;
    if (!looked) return;
    let was = looked.clientHeight, pushed = 0;
    const size = new ResizeObserver(() => {
      const more = fields ? was - looked.clientHeight : looked.clientHeight - was;
      was = looked.clientHeight;
      const scroller = fields ?? scrollerOf(el);
      if (!more || !scroller) return;
      if (!fields) {
        if (more > 0 && scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop <= more + 2) scroller.scrollTop += more;
        return;
      }
      if (more > 0 && !now.current) return;
      const from = scroller.scrollTop;
      if (more < 0 && scroller.contains(document.activeElement)) { pushed = 0; return; }
      scroller.scrollTop += more > 0 ? more : -Math.min(-more, pushed);
      pushed = Math.max(0, pushed + scroller.scrollTop - from);
    });
    size.observe(looked);
    return () => size.disconnect();
    /* It is drawn anew when it goes to the row of buttons. */
  }, [dock, row]);
}
