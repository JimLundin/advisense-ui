import * as React from "react";
import { cx, controlBox, own, type PartProps } from "../recipes";
import { promised, scrollerOf, type ElementRef, useControlled, useLayout } from "../hooks";
import { useStrings } from "../provider";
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
  /** The text, owned by the app: to keep a draft for each conversation. */
  value?: string;
  /** Called with the text on every change, and with "" once it is sent. */
  onValueChange?: (value: string) => void;
}

/** A conversation opens at its newest message, and follows it as long as the person is at the end. Someone reading further up stays there. */
function useNewest(bar: ElementRef<HTMLElement>) {
  React.useEffect(() => {
    const place = bar.current?.parentElement;
    if (!bar.current || !place) return;
    const scroller = scrollerOf(bar.current);
    const target = scroller === document.documentElement ? window : scroller;
    let atEnd = true, height = 0;
    const show = () => { height = scroller.scrollHeight; if (atEnd) scroller.scrollTop = height; };
    /* Content that grows moves the end away without anyone scrolling, so only a scroll at the same height says where the person is. */
    const follow = () => { if (scroller.scrollHeight === height) atEnd = height - scroller.scrollTop - scroller.clientHeight < 48; };
    const frame = requestAnimationFrame(show);
    const observer = new ResizeObserver(show);
    observer.observe(place);
    target.addEventListener("scroll", follow, { passive: true });
    return () => { cancelAnimationFrame(frame); observer.disconnect(); target.removeEventListener("scroll", follow); };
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

/**
 * The box to write in under a conversation, as the last thing in a Page. It stays at the foot of the Page's place at every
 * size, above the navigation bar, and the conversation scrolls behind it. It starts as one line and grows with the text.
 * With a keyboard and mouse Enter sends and Shift+Enter starts a new line; on touch screens Enter is a new line.
 */
export function MessageBar({ label, onSend, sendLabel, actions, value: valueProp, onValueChange, ...rest }: MessageBarProps) {
  const t = useStrings();
  const [value, setValue] = useControlled(valueProp, "", onValueChange);
  const [sending, setSending] = React.useState(false);
  const bar = React.useRef<HTMLDivElement>(null);
  const box = React.useRef<HTMLTextAreaElement>(null);
  useNewest(bar);
  useTextHeight(box, value);
  const text = value.trim();
  const send = async () => {
    if (!text || sending) return;
    const work = promised(onSend(text));
    if (work) {
      setSending(true);
      try { await work; } catch { return; } finally { setSending(false); }
    }
    setValue("");
    /* The button that was pressed is off now that the box is empty. */
    if (bar.current?.contains(document.activeElement) || document.activeElement === document.body) box.current?.focus({ preventScroll: true });
  };
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing || !matchMedia("(pointer: fine)").matches) return;
    event.preventDefault();
    void send();
  };
  return (
    <div ref={bar} data-adv-message-bar className="adv:sticky adv:bottom-(--adv-shell-bottom,0px) adv:z-(--adv-layer-bar) adv:mt-auto adv:mr-[calc(var(--adv-gutter-right,0px)*-1)] adv:ml-[calc(var(--adv-gutter-left,0px)*-1)] adv:flex adv:items-end adv:gap-2 adv:border-t adv:border-hairline adv:bg-surface adv:pt-3 adv:pr-(--adv-gutter-right,0px) adv:pb-[calc(var(--adv-space-1)+var(--adv-space-half)+var(--adv-shell-safe-bottom,var(--adv-safe-bottom)))] adv:pl-(--adv-gutter-left,0px) adv:screen-only" {...own(rest)}>
      {actions}
      <textarea ref={box} rows={1} aria-label={label} placeholder={label} value={value} readOnly={sending} onChange={(e) => setValue(e.target.value)} onKeyDown={onKeyDown}
        className={cx(controlBox, "adv:block adv:min-h-(--adv-control-md) adv:pointer-coarse:min-h-(--adv-control-lg) adv:min-w-0 adv:flex-1 adv:resize-none adv:field-sizing-content adv:max-h-40 adv:overflow-y-auto adv:py-2 adv:pointer-coarse:py-3 adv:short:max-h-20")} />
      <Button icon="send" aria-label={sendLabel ?? t.send} disabled={!text} loading={sending} onClick={() => void send()} />
    </div>
  );
}
