import * as React from "react";
import { cx, actionRow, looseEnds, writeBar, writeBox, footBar } from "../recipes";
import { own, type PartProps } from "../lock";
import { promised, sendsNow, useControlled, useLayout, type ElementRef } from "../hooks";
import { TextBoxContext, UnsentContext, type DictationState } from "../contexts";
import { scrollerOf } from "../measure";
import { useRegisterBar } from "../presence";
import { useStrings } from "../provider";
import { wordsIn } from "../content";
import { Button } from "./Button";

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
  /** Beside the box where both have room, else in a line above it: the Answers to the question that is open, or a ToggleGroup for whom the message is to. One answer stands beside the box on a phone too, and goes while there is a message. */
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

/**
 * A conversation opens at its newest message, and follows it as long as the person is at the end. Someone reading further
 * up stays there. What scrolls is not always the same: a SplitView's pane scrolls by itself, and with one pane at a time
 * the page does. So it is looked up each time, and the place is carried over when it changes or gets another height. Returns a function that goes
 * to the end, wherever the person is (for a message of their own), and whether they are away from it now.
 */
function useNewest(bar: ElementRef<HTMLElement>, opensAtTop: boolean): [() => void, boolean] {
  const [away, setAway] = React.useState(false);
  const goToEnd = React.useRef(() => {});
  React.useEffect(() => {
    const foot = bar.current;
    const place = foot?.parentElement;
    if (!foot || !place) return;
    let scroller: HTMLElement | undefined, atEnd = !opensAtTop, height = 0, view = 0, top = 0;
    /* The last message in view above the bar, and how far its end is from the bar. */
    let reading: { message: Element; gap: number } | undefined;
    const gapOf = (message: Element) => foot.getBoundingClientRect().top - message.getBoundingClientRect().bottom;
    const settle = () => {
      /* Out of sight (another tab, the other pane) nothing can be measured. It is put right when it shows again. */
      if (!foot.getClientRects().length) { watch(undefined); return; }
      const now = scrollerOf(foot);
      const moved = now !== scroller;
      if (!moved && now.scrollHeight === height && now.clientHeight === view) return;
      const resized = moved || now.clientHeight !== view;
      if (moved) watch(now);
      height = now.scrollHeight;
      view = now.clientHeight;
      /* All of it is in view: there is no other place to be. A page that opens at its top may only not have all its content yet. */
      if (height - view < 48 && !opensAtTop) atEnd = true;
      if (atEnd) now.scrollTop = height;
      else if (resized && reading?.message.isConnected) now.scrollTop += reading.gap - gapOf(reading.message);
      top = now.scrollTop;
      setAway(!atEnd && height - view >= 48);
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
      atEnd = height - top - view < 48;
      setAway(!atEnd);
      if (atEnd) return;
      const edge = foot.getBoundingClientRect().top;
      for (let message = foot.previousElementSibling; message; message = message.previousElementSibling) {
        if (message.getBoundingClientRect().top >= edge) continue;
        reading = { message, gap: gapOf(message) };
        break;
      }
    };
    goToEnd.current = () => { atEnd = true; setAway(false); if (scroller) { scroller.scrollTop = scroller.scrollHeight; top = scroller.scrollTop; } };
    observer.observe(place);
    window.addEventListener("resize", settle);
    document.addEventListener("scroll", follow, { capture: true, passive: true });
    return () => { observer.disconnect(); window.removeEventListener("resize", settle); document.removeEventListener("scroll", follow, true); };
  }, [bar, opensAtTop]);
  return [React.useCallback(() => goToEnd.current(), []), away];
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

/** Browsers without `field-sizing` need the height of the text measured, on every change of the text and of the width. */
function useTextHeight(box: ElementRef<HTMLTextAreaElement>, value: string) {
  const fit = React.useCallback(() => {
    const el = box.current;
    if (!el || CSS.supports("field-sizing", "content")) return;
    el.style.height = "0";
    el.style.height = `${el.scrollHeight + el.offsetHeight - el.clientHeight}px`;
  }, [box]);
  useLayout(fit, [fit, value]);
  React.useEffect(() => {
    let width = 0;
    const observer = new ResizeObserver(([entry]) => { if (entry.contentRect.width !== width) { width = entry.contentRect.width; fit(); } });
    if (box.current) observer.observe(box.current);
    return () => observer.disconnect();
  }, [box, fit]);
}

/** What stands before and after the box: on its last line, in the middle of it, and never wider than the words need. */
const barActions = cx(looseEnds, "adv:flex adv:flex-wrap adv:min-h-(--adv-control-md) adv:max-w-1/2 adv:flex-none adv:items-center adv:gap-1 adv:pointer-coarse:min-h-(--adv-control-lg)");

/**
 * The box to write in under a conversation, as the last thing in a Page. It stays at the foot of the Page's place at every
 * size, above the navigation bar, and the conversation scrolls behind it. It starts as one line and grows with the text.
 * With a keyboard and mouse Enter sends and Shift+Enter starts a new line; on touch screens Enter is a new line.
 */
export function MessageBar({ label, onSend, sendLabel, actions, actionsAfter, actionsAbove, value: valueProp, onValueChange, attachments, onStop, opensAtTop = false, ...rest }: MessageBarProps) {
  const t = useStrings();
  const [value, setValue] = useControlled(valueProp, "", onValueChange);
  const [sending, setSending] = React.useState(false);
  const bar = React.useRef<HTMLDivElement>(null);
  const box = React.useRef<HTMLTextAreaElement>(null);
  const [showNewest, away] = useNewest(bar, opensAtTop);
  useRegisterBar(bar);
  useBarHeight(bar);
  useTextHeight(box, value);
  const text = value.trim();
  /* While someone speaks, and when that went wrong, the bar is the recording's: it takes the place of an empty box, and stands under one with text in it. */
  const [speech, setSpeech] = React.useState<DictationState>("ready");
  const [covers, setCovers] = React.useState(false);
  const speaking = speech === "busy";
  const taken = speech !== "ready";
  const onDictation = (state: DictationState) => { if (state !== "ready" && !taken) setCovers(!box.current?.value); setSpeech(state); };
  const ready = text !== "" || (attachments != null && attachments !== false);
  const toBox = () => box.current?.focus({ preventScroll: true });
  const send = async () => {
    if (!ready || sending || speaking) return;
    const work = promised(onSend(text));
    if (work) {
      setSending(true);
      try { await work; } catch { return; } finally { setSending(false); }
    }
    setValue("");
    showNewest();
    /* The button that was pressed is off now that the box is empty. */
    if (bar.current?.contains(document.activeElement) || document.activeElement === document.body) toBox();
  };
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (!sendsNow(event)) return;
    event.preventDefault();
    void send();
  };
  return (
    <div ref={bar} data-adv-message-bar className={cx(footBar, writeBar, "adv:group/bar adv:mt-auto adv:mb-(--adv-foot-room) adv:flex-wrap adv:gap-x-2 adv:@max-panes:has-[[data-adv-above]>:is(button,a[data-adv-small=button],[data-adv-one]):nth-child(1_of_:not(:empty)):nth-last-child(1_of_:not(:empty))]:gap-x-(--adv-write-gap) adv:gap-y-[max(var(--adv-write-gap),var(--adv-space-half)*2)] adv:pointer-coarse:gap-y-2 adv:items-end adv:[--adv-foot-side:max(0px,(100%-56rem)/2)]")} {...own(rest)}>
      {away && (
        <span className="adv:absolute adv:bottom-full adv:left-1/2 adv:mb-3 adv:-translate-x-1/2 adv:rounded-(--adv-shape-action) adv:bg-float adv:shadow-(--adv-shadow-overlay)">
          <Button variant="ghost" icon="arrow_downward" aria-label={t.toNewest} onClick={() => { showNewest(); if (matchMedia("(pointer: fine)").matches) toBox(); }} />
        </span>
      )}
      {/* Beside the box where both have room, on a line of its own where they don't: the box takes all the room there is left, and wraps under this when that is too little.
          A button in it is as far from the side as from the top, as Send is at the other end, so text in it keeps its own distance (Answers).
          In a narrow place one answer shares the line with the box, and is put away while there is a message: the text gets the whole line, and is not taken for what is approved.
          Hidden and not removed, also while someone speaks: an answer may be on its way. */}
      {actionsAbove && <div data-adv-above data-unsent={ready ? "" : undefined} className={cx(actionRow, looseEnds, "adv:has-[>[data-adv-segmented]]:-my-[calc((--spacing(10)-var(--adv-control-md))/2)] adv:pointer-coarse:has-[>[data-adv-segmented]]:my-0 adv:min-h-(--adv-control-md) adv:pointer-coarse:min-h-(--adv-control-lg) adv:flex-[1_1_auto] adv:gap-x-4 adv:@max-panes:data-unsent:has-[>:is(button,a[data-adv-small=button],[data-adv-one]):nth-child(1_of_:not(:empty)):nth-last-child(1_of_:not(:empty))]:hidden", taken && "adv:hidden")}><UnsentContext.Provider value={ready}>{wordsIn(actionsAbove)}</UnsentContext.Provider></div>}
      <div className={cx("adv:flex adv:min-w-0 adv:flex-[999_1_22rem] adv:@max-panes:group-has-[[data-adv-above]>:is(button,a[data-adv-small=button],[data-adv-one]):nth-child(1_of_:not(:empty)):nth-last-child(1_of_:not(:empty))]/bar:basis-40 adv:items-end adv:gap-(--adv-write-gap)", (taken || !!attachments) && "adv:flex-wrap")}>
        {!taken && attachments && <div className={cx(actionRow, looseEnds, "adv:flex-[1_0_100%] adv:px-[calc(--spacing(1)-var(--adv-write-gap)/2)] adv:pt-1 adv:pb-2")}>{attachments}</div>}
        {!taken && actions && <div className={barActions}>{actions}</div>}
        <textarea ref={box} rows={1} aria-label={label} placeholder={label} value={value} readOnly={sending} onChange={(e) => setValue(e.target.value)} onKeyDown={onKeyDown}
          className={cx(writeBox, taken ? (covers ? "adv:hidden" : "adv:block adv:flex-[1_0_100%]") : "adv:block adv:flex-1", "adv:min-h-(--adv-control-md) adv:pointer-coarse:min-h-(--adv-control-lg) adv:min-w-0 adv:resize-none adv:placeholder:whitespace-nowrap adv:placeholder:-mr-(--adv-write-side) adv:placeholder:mask-r-from-[calc(100%-var(--adv-write-side))] adv:field-sizing-content adv:max-h-40 adv:overflow-y-auto adv:py-[max(calc((var(--adv-control-md)-1lh)/2-1px),4px)] adv:pointer-coarse:py-[max(calc((var(--adv-control-lg)-1lh)/2-1px),4px)] adv:short:max-h-20")} />
        {actionsAfter && <div className={taken ? "adv:contents" : cx(barActions, "adv:not-has-[[data-adv-dictation]]:pr-1")}><TextBoxContext.Provider value={{ box, off: sending, onDictation }}>{actionsAfter}</TextBoxContext.Provider></div>}
        {!taken && onStop && <Button variant={ready ? "ghost" : "primary"} icon="stop" aria-label={t.stop} onClick={() => { onStop(); toBox(); }} />}
        {/* Beside one answer in a narrow place it comes with the message: with nothing to send, its room is the box's. */}
        {!taken && (!onStop || ready) && <span className={cx("adv:contents", !ready && "adv:@max-panes:group-has-[[data-adv-above]>:is(button,a[data-adv-small=button],[data-adv-one]):nth-child(1_of_:not(:empty)):nth-last-child(1_of_:not(:empty))]/bar:hidden")}><Button icon="send" aria-label={sendLabel ?? t.send} disabled={!ready} loading={sending} onClick={() => void send()} /></span>}
      </div>
    </div>
  );
}
