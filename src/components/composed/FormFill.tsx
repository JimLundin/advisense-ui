import * as React from "react";
import { flushSync } from "react-dom";
import { cx, actionRow, controlFrame, text as type } from "../../recipes";
import { InBarContext, TextBoxContext, type DictationState } from "../../contexts";
import { FillPlaceContext, FormControlsContext, type FillAnswer, type FillHandler, type FormControls, type Recorder } from "../../filling";
import { sendsNow, useMergedRef } from "../../hooks";
import { useOpener, useSmoothHeight, useUnfolding } from "../../motion";
import { useStrings } from "../../provider";
import { Button } from "../base/Button";
import { Spinner } from "../base/Feedback";
import { Icon } from "../base/Icon";
import { Textarea } from "../base/Input";
import { Dictation } from "./Dictation";

/* ---------- The button at the top of a Form that fills it in, and the box it opens. Not exported: every Form has it ---------- */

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

export function FormFill({ controls, onFill, createRecorder }: { controls: FormControls; onFill: FillHandler; createRecorder?: () => Recorder | undefined }) {
  const { fill: t, stop, close } = useStrings();
  const [value, setValue] = React.useState("");
  const [state, setState] = React.useState<State>({ at: "ready" });
  const [rounds, setRounds] = React.useState<Round[]>([]);
  /* Made once, as soon as the app has one: it can come later than the form, and holds a recording between two renders. */
  const made = React.useRef<{ recorder: Recorder | undefined } | undefined>(undefined);
  if (!made.current && createRecorder) made.current = { recorder: createRecorder() };
  const recorder = made.current?.recorder;
  /* At rest it is a button to write and one to talk. Either opens the box, and the focus comes back to the one that was pressed. */
  const [open, setOpen] = React.useState<"write" | "talk" | undefined>(undefined);
  useOpener();
  const root = React.useRef<HTMLDivElement>(null), byWriting = React.useRef<HTMLButtonElement>(null), byTalking = React.useRef<HTMLButtonElement>(null);
  const surface = useMergedRef<HTMLDivElement>(useSmoothHeight<HTMLDivElement>(), root), unfolding = useUnfolding<HTMLDivElement>();
  const box = React.useRef<HTMLTextAreaElement>(null);
  const work = React.useRef<AbortController | undefined>(undefined);
  const earlier = React.useRef<{ text: string; message?: string }[]>([]);
  const [speech, setSpeech] = React.useState<DictationState>("ready");
  /* As in a MessageBar, a recording takes the place of an empty box and stands under one with text in it. */
  const [covers, setCovers] = React.useState(false);
  const taken = speech !== "ready";
  const working = state.at === "working";
  React.useEffect(() => () => work.current?.abort(), []);

  const show = (how: "write" | "talk") => {
    /* Within the press: a phone opens its keyboard only then. A Dictation takes the focus itself. */
    flushSync(() => setOpen(how));
    if (how === "write") box.current?.focus();
  };
  /* What is written stays for the next time. Someone who has gone on to a field keeps the focus there. */
  const hide = () => {
    const from = open, inside = root.current?.contains(document.activeElement);
    flushSync(() => setOpen(undefined));
    if (inside) (from === "talk" ? byTalking : byWriting).current?.focus({ preventScroll: true });
  };
  /* On a touch screen the box would keep the keyboard over the form that is being filled in. */
  const toBox = () => { if (matchMedia("(pointer: fine)").matches) box.current?.focus({ preventScroll: true }); else box.current?.blur(); };
  const start = async (words: string) => {
    const text = words.trim();
    if (!text || work.current) return;
    const mine = work.current = new AbortController();
    const asked = controls.fields();
    setState({ at: "working" });
    toBox();
    let answer: FillAnswer;
    try { answer = await onFill({ text, fields: asked.map((field) => field.info), earlier: [...earlier.current], signal: mine.signal }); } catch {
      if (work.current === mine) { work.current = undefined; setState({ at: "failed" }); }
      return;
    }
    if (work.current !== mine) return;
    work.current = undefined;
    const message = typeof answer?.message === "string" ? answer.message.trim() : "";
    const { changes, leftOut } = put(controls, asked, typeof answer?.values === "object" && answer.values ? answer.values : {});
    earlier.current.push({ text, ...(message && { message }) });
    if (changes.length) setRounds((all) => [...all, { text, changes }]);
    setValue("");
    setState({ at: "ready", message: [changes.length ? t.filled(changes.length) : !message && !leftOut.length && t.nothing, leftOut.length > 0 && t.leftOut(leftOut)].filter(Boolean).join(" "), word: message });
    /* Done: the form has the place again. A question, or words that led to nothing, ask for more. */
    if (changes.length && !message) hide();
  };
  const halt = () => { work.current?.abort(); work.current = undefined; setState({ at: "ready" }); toBox(); };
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
    setRounds(left);
    setValue((begun) => begun.trim() ? begun : last.text);
    setState({ at: "ready", message: t.undone });
    if (open) toBox();
    else byWriting.current?.focus({ preventScroll: true });
  };

  const ready = value.trim() !== "";
  const label = rounds.length ? t.more : t.label;
  const message = working ? t.working : state.at === "failed" ? t.failed : state.message ?? (open ? t.hint : "");
  const undoing = rounds.length > 0 && <Button variant="ghost" size={open ? "sm" : "md"} onClick={undo}>{t.undo}</Button>;
  return (
    <div ref={surface} data-adv-form-fill={open ? state.at : "closed"} className="adv:flex adv:min-w-0 adv:flex-col adv:gap-1.5 adv:screen-only">
      {!open && (
        <div className={actionRow}>
          <Button ref={byWriting} variant="secondary" icon="auto_awesome" aria-expanded={false} onClick={() => show("write")}>{rounds.length ? t.change : t.open}</Button>
          {recorder && <Button ref={byTalking} variant="secondary" icon="mic" aria-label={t.talk} onClick={() => show("talk")} />}
          {undoing}
        </div>
      )}
      {/* Its own box is not one of the fields. */}
      {open && <FormControlsContext.Provider value={null}><FillPlaceContext.Provider value={null}>
        <div ref={unfolding} className={cx(controlFrame, "adv:[--adv-control-md:--spacing(8)] adv:pointer-coarse:[--adv-control-lg:--spacing(11)] adv:[--adv-press-out:--spacing(1)] adv:flex adv:items-end adv:gap-1 adv:p-1 adv:pointer-coarse:p-0.5 adv:[--adv-write-line:transparent] adv:[--adv-write-line-on:transparent] adv:[--adv-write:transparent] adv:[--adv-write-ring:0px] adv:[--adv-write-side:--spacing(1)]", taken && "adv:flex-wrap")}>
          {!(taken && covers) && <span className="adv:grid adv:h-(--adv-control-md) adv:w-8 adv:flex-none adv:place-items-center adv:self-start adv:pointer-coarse:h-(--adv-control-lg)">{working ? <Spinner size={20} label={t.working} /> : taken ? <Icon name="auto_awesome" /> : <Button variant="ghost" icon="close" aria-label={close} onClick={hide} />}</span>}
          <div className={taken ? (covers ? "adv:hidden" : "adv:min-w-0 adv:flex-[1_0_calc(100%-3rem)]") : "adv:min-w-0 adv:flex-1"}>
            <InBarContext.Provider value>
              <Textarea ref={box} rows={1} aria-label={label} placeholder={label} value={value} readOnly={working} onChange={(e) => setValue(e.target.value)}
                onKeyDown={(event) => {
                  /* Escape closes the box, not the dialog around it. */
                  if (event.key === "Escape" && !working && !event.nativeEvent.isComposing) { event.stopPropagation(); hide(); return; }
                  if (!sendsNow(event)) return; event.preventDefault(); void start(value);
                }} />
            </InBarContext.Provider>
          </div>
          {!ready && !taken && !working && undoing}
          {recorder && (
            <div className={taken ? "adv:contents" : working ? "adv:hidden" : "adv:flex adv:flex-none"}>
              <TextBoxContext.Provider value={{ box, off: false, begins: open === "talk", onDiscarded: () => { if (open === "talk" && !box.current?.value) hide(); }, onSaid: (said) => void start(said), onDictation: (next) => { if (next !== "ready" && !taken) setCovers(!box.current?.value); setSpeech(next); } }}><Dictation {...recorder} /></TextBoxContext.Provider>
            </div>
          )}
          {!taken && (ready || working) && <Button key="main" variant={working ? "secondary" : "primary"} icon={working ? "stop" : "arrow_upward"} aria-label={working ? stop : t.start} onClick={() => (working ? halt() : void start(value))} />}
        </div>
      </FillPlaceContext.Provider></FormControlsContext.Provider>}
      <p role="status" className={cx(state.at === "failed" ? type.error : type.help, !message && !(state.at === "ready" && state.word) && "adv:sr-only")}>
        {message}
        {/* What the AI says to the person stands out from what we say about it. */}
        {state.at === "ready" && state.word && <span className={cx("adv:text-ink", message && "adv:block")}>{message && " "}{state.word}</span>}
      </p>
    </div>
  );
}
