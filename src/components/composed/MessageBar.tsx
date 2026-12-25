import * as React from "react";
import { cx, actionRow, looseEnds, writeRing, footBand, footBox, joinedBox } from "../../recipes";
import { own, type PartProps } from "../../lock";
import { promised, sendsNow, useControlled, useLayout, type ElementRef } from "../../hooks";
import { InBarContext, TextBoxContext, UnsentContext, type DictationState } from "../../contexts";
import { focusPlace } from "../../focus";
import { scrollerOf } from "../../measure";
import { useSmoothHeight } from "../../motion";
import { useJoin, useOpenQuestions } from "../../joining";
import { useRegisterBar } from "../../presence";
import { useStrings } from "../../provider";
import { wordsIn } from "../../content";
import { Button } from "../base/Button";
import { Icon } from "../base/Icon";
import { Textarea } from "../base/Input";

/* ---------- Message bar ---------- */

export interface MessageBarProps extends PartProps {
  /** What is written here: "Reply to Nordic Bank". Shown in the empty box, and its accessible name. */
  label: string;
  /** Called with the text, without the space around it. Return a promise to show that it is being sent; if it fails, the text stays in the box and the app says why, in a toast for example. */
  onSend: ((text: string) => void) | ((text: string) => PromiseLike<unknown>);
  /** Accessible name of the send button. Default: the provider's "Send". */
  sendLabel?: string;
  /** Before the box: an icon-only ghost Button, to attach a file. */
  actions?: React.ReactNode;
  /** After the box, before the send button: a Dictation. */
  actionsAfter?: React.ReactNode;
  /** At the top of the box, with the field under it: the Answers to the question that is open, or a ToggleGroup for whom the message is to. */
  actionsAbove?: React.ReactNode;
  /** The text, owned by the app: to keep a draft for each conversation. */
  value?: string;
  /** Called with the text on every change, and with "" once it is sent. */
  onValueChange?: (value: string) => void;
  /** Files that go along with the next message: Attachments with `onRemove`, in a line above the box. With one of them, a message can be sent without words. */
  attachments?: React.ReactNode;
  /** Given while someone answers (an assistant that works): shows a button that stops them. A message can still be sent. */
  onStop?: () => void;
  /** Opens the page at its top and not at its newest message: where one thing to read and decide fills the page, and the messages under it are few. A message of one's own still goes to the end. */
  opensAtTop?: boolean;
}

/** How long what opens or closes in a conversation may take, in ms. */
const TURNING = 800;

/**
 * A conversation opens at its newest message, and follows it as long as the person is at the end. Someone reading further
 * up stays there. What scrolls is not always the same: a SplitView's pane scrolls by itself, and with one pane at a time
 * the page does. So it is looked up each time, and the place is carried over when it changes or gets another height. Returns a function that goes
 * to the end, wherever the person is (for a message of their own), whether they are away from it now, and a function that lets go of
 * the end, for a page that is about to go somewhere else (joining.ts). What a person opens in the conversation (steps, a file) opens
 * under their finger: it stays where it is and pushes the rest down, also at the end.
 */
function useNewest(bar: ElementRef<HTMLElement>, opensAtTop: boolean): [() => void, boolean, () => void] {
  const [away, setAway] = React.useState(false);
  const goToEnd = React.useRef(() => {});
  const leaveEnd = React.useRef(() => {});
  React.useEffect(() => {
    const foot = bar.current;
    const place = foot?.parentElement;
    if (!foot || !place) return;
    let scroller: HTMLElement | undefined, atEnd = !opensAtTop, height = 0, view = 0, top = 0;
    /* The last message in view above the bar, and how far its end is from the bar. */
    let reading: { message: Element; gap: number } | undefined;
    /* When something in the conversation was last opened or closed by a press. */
    let turned = -Infinity;
    /* The page was made longer at its start, to bring a question to the field. Its end is then not what the person reads. */
    const lifted = () => place.style.getPropertyValue("--adv-lift") !== "";
    /* A page to give work on has no messages, and so no newest one to go to. */
    const talks = () => !opensAtTop || place.querySelector("article") !== null;
    const gapOf = (message: Element) => foot.getBoundingClientRect().top - message.getBoundingClientRect().bottom;
    const settle = () => {
      /* Out of sight (another tab, the other pane) nothing can be measured. It is put right when it shows again. */
      if (!foot.getClientRects().length) { watch(undefined); return; }
      const now = scrollerOf(foot);
      const moved = now !== scroller;
      if (!moved && now.scrollHeight === height && now.clientHeight === view) return;
      const resized = moved || now.clientHeight !== view;
      if (!resized && performance.now() - turned < TURNING && !lifted()) atEnd = now.scrollHeight <= height && now.scrollHeight - now.scrollTop - now.clientHeight < 1;
      if (moved) watch(now);
      height = now.scrollHeight;
      view = now.clientHeight;
      /* All of it is in view: there is no other place to be. A page that opens at its top may only not have all its content yet. */
      if (height - view < 48 && !opensAtTop && !lifted()) atEnd = true;
      if (atEnd) now.scrollTop = height;
      else if (resized && reading?.message.isConnected) now.scrollTop += reading.gap - gapOf(reading.message);
      top = now.scrollTop;
      setAway(!atEnd && height - view >= 48 && talks());
    };
    const observer = new ResizeObserver(settle);
    const watch = (next: HTMLElement | undefined) => {
      if (scroller && scroller !== document.documentElement) observer.unobserve(scroller);
      if (next && next !== document.documentElement) observer.observe(next);
      scroller = next;
    };
    /* Content that grows and a view that changes move the end away without anyone scrolling, so only a scroll at the same size says where the person is.
       One thing is a person's in any case: up, while the content only grew. Without this, a message that comes in the same moment pulls the reader back down. */
    const follow = (event: Event) => {
      if (!scroller || (event.target === document ? document.documentElement : event.target) !== scroller) return;
      const up = scroller.scrollTop < top - 1 && scroller.scrollHeight >= height;
      if ((scroller.scrollHeight !== height && !up) || scroller.clientHeight !== view || scrollerOf(foot) !== scroller) return;
      top = scroller.scrollTop;
      atEnd = height - top - view < 48 && !lifted();
      setAway(!atEnd && talks());
      if (atEnd) return;
      const edge = foot.getBoundingClientRect().top;
      for (let message = foot.previousElementSibling; message; message = message.previousElementSibling) {
        if (message.getBoundingClientRect().top >= edge) continue;
        reading = { message, gap: gapOf(message) };
        break;
      }
    };
    const turn = (event: Event) => {
      const part = event.target instanceof Element ? event.target.closest("[aria-expanded]:not([aria-haspopup])") : null;
      if (part && place.contains(part) && !foot.contains(part)) turned = performance.now();
    };
    goToEnd.current = () => { atEnd = true; turned = -Infinity; setAway(false); if (scroller) { scroller.scrollTop = scroller.scrollHeight; top = scroller.scrollTop; } };
    leaveEnd.current = () => { atEnd = false; };
    observer.observe(place);
    window.addEventListener("resize", settle);
    document.addEventListener("click", turn, true);
    document.addEventListener("scroll", follow, { capture: true, passive: true });
    return () => { observer.disconnect(); document.removeEventListener("click", turn, true); window.removeEventListener("resize", settle); document.removeEventListener("scroll", follow, true); };
  }, [bar, opensAtTop]);
  return [React.useCallback(() => goToEnd.current(), []), away, React.useCallback(() => leaveEnd.current(), [])];
}

/** Tells the Page how tall the bar is, so that what gets the focus is scrolled clear of it (base.css). */
function useBarHeight(bar: ElementRef<HTMLElement>) {
  useLayout(() => {
    const el = bar.current, page = el?.closest<HTMLElement>("[data-adv-page]");
    if (!el || !page) return;
    const tell = () => page.style.setProperty("--adv-bar-height", `${el.offsetHeight}px`);
    const observer = new ResizeObserver(tell);
    observer.observe(el);
    tell();
    return () => { observer.disconnect(); page.style.removeProperty("--adv-bar-height"); };
  }, [bar]);
}

/** The share of the box that the words get beside the buttons, under which more than one line of them gets a line of its own. */
const ENOUGH = 0.8;
/**
 * Whether the words stand over the buttons, across the whole box. They do from their second line on, where the buttons beside them
 * take much of the width: on a phone. It stays so until the field is empty, so that nothing goes back and forth at the end of a line.
 */
function useWordsOver(field: ElementRef<HTMLTextAreaElement>, value: string, off: boolean): boolean {
  const [over, setOver] = React.useState(false);
  const [width, setWidth] = React.useState(0);
  React.useEffect(() => {
    const row = field.current?.closest("[data-adv-write-row]");
    if (!row) return;
    /* In a row of another width it starts over from one line. */
    const observer = new ResizeObserver(([entry]) => { setWidth(Math.round(entry.contentRect.width)); });
    observer.observe(row);
    return () => observer.disconnect();
  }, [field]);
  useLayout(() => { setOver(false); }, [width]);
  useLayout(() => {
    const el = field.current, row = el?.closest("[data-adv-write-row]");
    if (off || !el || !row) return;
    if (!value) { setOver(false); return; }
    if (over || el.offsetWidth >= row.clientWidth * ENOUGH) return;
    const { lineHeight, paddingTop, paddingBottom } = getComputedStyle(el);
    if (el.scrollHeight - parseFloat(paddingTop) - parseFloat(paddingBottom) > parseFloat(lineHeight) * 1.5) setOver(true);
  }, [field, value, off, over, width]);
  return over && !off;
}

/** What stands before and after the field: on its last line, in the middle of it, and never wider than the words need. */
const barActions = cx(looseEnds, "adv:flex adv:flex-wrap adv:min-h-(--adv-control-md) adv:max-w-1/2 adv:flex-none adv:items-center adv:gap-1 adv:pointer-coarse:min-h-(--adv-control-lg)");

/** What leads to another place in the conversation floats over it, in the middle above the box. */
const aboveBar = "adv:absolute adv:bottom-full adv:left-1/2 adv:mb-3 adv:-translate-x-1/2 adv:rounded-(--adv-shape-action) adv:bg-float adv:shadow-(--adv-shadow-overlay) adv:whitespace-nowrap adv:group-data-adv-joined/bar:hidden";

/** Send and Stop have a ground, so they keep 8px from what stands before them, also where the parts of the box have no gap. */
const sendRoom = "adv:flex adv:pl-[calc(--spacing(2)-var(--adv-write-gap))]";

/**
 * The box to write in under a conversation, as the last thing in a Page. It stays at the foot of the Page's place at every
 * size, above the navigation bar, and the conversation scrolls behind it. It starts as one line and grows with the text.
 * An open Question that scrolls to it becomes one box with it: what is written, and the button at its end, then answer the question.
 * With a keyboard and mouse Enter sends and Shift+Enter starts a new line; on touch screens Enter is a new line.
 */
export function MessageBar({ label, onSend, sendLabel, actions, actionsAfter, actionsAbove, value: valueProp, onValueChange, attachments, onStop, opensAtTop = false, ...rest }: MessageBarProps) {
  const t = useStrings();
  const [value, setValue] = useControlled(valueProp, "", onValueChange);
  const [sending, setSending] = React.useState(false);
  const bar = React.useRef<HTMLDivElement>(null);
  /* For files, answers and a recording that come and go. */
  const room = useSmoothHeight<HTMLDivElement>({ foot: true });
  const box = React.useRef<HTMLTextAreaElement>(null);
  const [showNewest, away, leaveEnd] = useNewest(bar, opensAtTop);
  useRegisterBar(bar);
  useBarHeight(bar);
  const text = value.trim();
  /* While someone speaks, and when that went wrong, the bar is the recording's: it takes the place of an empty box, and stands under one with text in it. */
  const [speech, setSpeech] = React.useState<DictationState>("ready");
  const [covers, setCovers] = React.useState(false);
  const speaking = speech === "busy";
  const taken = speech !== "ready";
  const onDictation = (state: DictationState) => { if (state !== "ready" && !taken) setCovers(!box.current?.value); setSpeech(state); };
  /* For a second after a message is sent the answers stay off: a second press is not a yes. */
  const [justSent, setJustSent] = React.useState(false);
  React.useEffect(() => { if (!justSent) return; const timer = setTimeout(() => setJustSent(false), 1000); return () => clearTimeout(timer); }, [justSent]);
  const files = attachments != null && attachments !== false;
  const ready = text !== "" || files;
  const held = ready || taken || justSent;
  const over = useWordsOver(box, value, taken);
  /* An open question of this page that lies against the box, or the one the words in it were begun for. */
  const [joining, questions] = useOpenQuestions();
  const writing = value !== "" || taken;
  useJoin(joining, bar, !actionsAbove, leaveEnd);
  useLayout(() => joining?.set({ writing, held: writing ? joining.get().joined : undefined }), [joining, writing]);
  const to = writing ? questions.held : questions.joined;
  const asked = to === undefined ? undefined : questions.open.get(to);
  /* A file can only go with a message, and so do words the question doesn't take. */
  const answers = asked && !files && (text === "" || asked.words);
  const canAnswer = !!asked && (text !== "" || !!asked.only || asked.ready);
  const toBox = () => box.current?.focus({ preventScroll: true });
  const reply = async (question: NonNullable<typeof asked>) => {
    if (!canAnswer || justSent || question.sending || speaking) return;
    const entry = to === undefined ? undefined : joining?.entries.get(to);
    if (!await entry?.asked.answer(text)) return;
    setValue("");
    setJustSent(true);
    /* On a touch screen the box would bring the keyboard up again. */
    if (!bar.current?.contains(document.activeElement) && document.activeElement !== document.body) return;
    if (matchMedia("(pointer: fine)").matches) toBox(); else if (entry?.card.isConnected) focusPlace(entry.card);
  };
  const send = async () => {
    if (asked && answers) { if (text) await reply(asked); return; }
    if (!ready || sending || speaking) return;
    const work = promised(onSend(text));
    if (work) {
      setSending(true);
      try { await work; } catch { return; } finally { setSending(false); }
    }
    setValue("");
    setJustSent(true);
    showNewest();
    /* The button that was pressed is off now that the box is empty. */
    if (bar.current?.contains(document.activeElement) || document.activeElement === document.body) toBox();
  };
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (!sendsNow(event)) return;
    event.preventDefault();
    void send();
  };
  const named = asked && !files && asked.words ? (asked.options ? t.somethingElse : t.yourAnswer) : label;
  return (
    <div ref={bar} data-adv-message-bar className={cx(footBand, "adv:group/bar adv:mt-auto adv:mb-(--adv-foot-room) adv:[--adv-foot-side:max(0px,(100%-44rem)/2)] adv:[--adv-foot-pad:calc(var(--adv-bar-pad)*(1-var(--adv-bar-reach)))] adv:has-[[data-adv-above]:not(:empty)]:[--adv-foot-pad:calc(--spacing(2)*(1-var(--adv-bar-reach)))]")} {...own(rest)}>
      {questions.next !== undefined && !writing ? (
        <span className={cx(aboveBar, "adv:move-in")}>
          <Button size="sm" variant="ghost" icon={questions.up ? "arrow_upward" : "arrow_downward"} onClick={() => joining?.goTo(questions.next!)}>{t.questionsWait(questions.open.size)}</Button>
        </span>
      ) : away && !questions.joined && (
        <span className={cx(aboveBar, "adv:move-in")}>
          <Button variant="ghost" icon="arrow_downward" aria-label={t.toNewest} onClick={() => { showNewest(); if (matchMedia("(pointer: fine)").matches) toBox(); }} />
        </span>
      )}
      {/* One box. Alone it is the field. With a question it holds, from the top, the question, its answers, and the field as the free one. */}
      <div ref={room} data-adv-write-box className={cx(footBox, !questions.joined && writeRing, "adv:flex adv:w-full adv:min-w-0 adv:flex-col adv:gap-2 adv:has-[[data-adv-above]:not(:empty)]:outline-none", joinedBox)}>
        {/* Nothing moves when someone writes or speaks: the answers are off until the field is empty again. */}
        {actionsAbove && <div data-adv-above className={cx(actionRow, looseEnds, "adv:empty:hidden adv:gap-x-4 adv:has-[>button]:justify-end")}><UnsentContext.Provider value={held}>{wordsIn(actionsAbove)}</UnsentContext.Provider></div>}
        {asked && writing && questions.joined !== to && <div data-adv-above className={actionRow}><Button size="sm" variant="ghost" icon="reply" onClick={() => joining?.goTo(to!)}>{t.answerTo(asked.title)}</Button></div>}
        <div data-adv-write-row className={cx(writeRing, "adv:relative adv:flex adv:min-w-0 adv:items-end adv:gap-(--adv-write-gap) adv:rounded-[calc(var(--adv-shape-bar)-var(--adv-foot-pad))] adv:group-has-[[data-adv-above]:not(:empty)]/bar:bg-write-well adv:group-[:not(:has([data-adv-above]:not(:empty)),[data-adv-joined])]/bar:outline-none", (taken || over || !!attachments) && "adv:flex-wrap")}>
          {!taken && attachments && <div className={cx(actionRow, looseEnds, "adv:-order-2 adv:flex-[1_0_100%] adv:px-[calc(--spacing(1)-var(--adv-write-gap)/2)] adv:pt-1 adv:pb-2")}>{attachments}</div>}
          {!taken && actions && <div className={barActions}>{actions}</div>}
          {/* Under a question the field is one of its rows, with a sign where the others have their marks. */}
          {!taken && !actions && <span aria-hidden className="adv:pointer-events-none adv:absolute adv:top-0 adv:left-[calc(--spacing(4)-var(--adv-foot-pad))] adv:grid adv:h-(--adv-control-md) adv:place-items-center adv:text-ink-muted adv:opacity-[calc(var(--adv-joined,0)*2.5-1.5)] adv:pointer-coarse:h-(--adv-control-lg)"><Icon name="edit" size={20} /></span>}
          <div className={cx(taken ? (covers ? "adv:hidden" : "adv:flex-[1_0_100%]") : over ? "adv:-order-1 adv:flex-[1_0_100%]" : "adv:flex-1", "adv:min-w-11", !taken && (actions ? over ? "adv:[--adv-field-in:0px]" : "adv:[--adv-field-in:calc(var(--adv-write-side)*(var(--adv-bar-reach)-1))]" : "adv:[--adv-field-in:calc(--spacing(11.5)-var(--adv-foot-pad)-var(--adv-write-side))]"))}>
            <InBarContext.Provider value>
              <Textarea ref={box} rows={1} aria-label={named} aria-describedby={asked && to} placeholder={named} value={value} readOnly={sending || asked?.sending} onChange={(e) => setValue(e.target.value)} onKeyDown={onKeyDown} />
            </InBarContext.Provider>
          </div>
          {over && <span className="adv:flex-[1_0_1px]" />}
          {actionsAfter && <div className={taken ? "adv:contents" : cx(barActions, "adv:not-has-[[data-adv-dictation]]:pr-1")}><TextBoxContext.Provider value={{ box, off: sending, onDictation }}>{actionsAfter}</TextBoxContext.Provider></div>}
          {!taken && onStop && <span className={cx(sendRoom, "adv:flex-none")}><Button variant={ready ? "ghost" : "primary"} icon="stop" aria-label={t.stop} onClick={() => { onStop(); toBox(); }} /></span>}
          {/* Under answers it comes with the message: with nothing to send, what can be pressed is an answer. */}
          {asked && answers && !taken && <span className={cx(sendRoom, "adv:min-w-0 adv:max-w-3/5")}><Button aria-describedby={to} disabled={!canAnswer || justSent} loading={asked.sending} onClick={() => void reply(asked)}>{text !== "" || !asked.options ? t.send : asked.only ?? t.sendChoice}</Button></span>}
          {!(asked && answers) && !taken && (!onStop || ready) && <span className={cx(sendRoom, "adv:flex-none", !ready && "adv:group-has-[[data-adv-above]>:is(button,a,[data-adv-answers])]/bar:hidden")}><Button icon="send" aria-label={sendLabel ?? t.send} disabled={!ready} loading={sending} onClick={() => void send()} /></span>}
        </div>
      </div>
    </div>
  );
}
