import * as React from "react";
import { cx, text, longWords, innerRhythm, actionRow, firstLine, titleLines, joinedCard, hoverQuiet, motion, actionShape, focusRing } from "../../recipes";
import { own, type PartProps } from "../../lock";
import { keepDates, datesIn, blocks } from "../../content";
import { promised, sendsNow, useMergedRef, type ElementRef } from "../../hooks";
import { UnsentContext } from "../../contexts";
import { useKeepPlace } from "../../focus";
import { useSmoothHeight } from "../../motion";
import { useAsked } from "../../joining";
import { useStrings } from "../../provider";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "../base/Accordion";
import { Button } from "../base/Button";
import { Checkbox, CheckboxGroup, RadioGroup } from "../base/Choice";
import { Spinner } from "../base/Feedback";
import { Icon } from "../base/Icon";
import { Textarea } from "../base/Input";
import { List, ListItem } from "../base/List";
import { CheckMark, RadioMark } from "../base/Marks";
import { Tag } from "../base/Tag";

/** One way to answer a Question. */
export interface QuestionOption {
  /** What `onAnswer` reports. */
  value: string;
  /** The answer in a few words, a verb where something will happen: "Send", "Don’t send", "Ask Erik first". */
  label: string;
  /** What it leads to, in one line. */
  description?: string;
  /** The one that is suggested, or the main step: a "Suggested" beside it in a row, or the filled button. */
  accent?: boolean;
}

/** What a person answered. */
export interface QuestionAnswer {
  /** The options they chose: one, several with `multiple`, or none when they wrote something instead. */
  values: string[];
  /** What they wrote in their own words, or "". */
  text: string;
}

export interface QuestionProps extends PartProps {
  /** The question, as the person answers it: "Send this to Erik Hansen?", "Which period should I look at?". */
  title: string;
  /** What happens then, or why it is asked, in one line. */
  description?: string;
  /** Material Symbols name for what it is about: "mail", "terminal". Default "help". Not shown over the field of a MessageBar. */
  icon?: string;
  /** What it is about, exactly: Facts, a FileDiff, a CodeBlock. */
  children?: React.ReactNode;
  /** The answers to choose from, two to four. In a Page with a MessageBar they are rows to choose from, and a single one is named on the button of the bar. Elsewhere they are buttons on one line, the main one last, or rows when one has a description. */
  options?: QuestionOption[];
  /** Several can be chosen, and are sent together. */
  multiple?: boolean;
  /** Called with the answer: an option, or the person's own words, which they can always give instead. Return a promise to show that it is on its way. */
  onAnswer?: ((answer: QuestionAnswer) => void) | ((answer: QuestionAnswer) => PromiseLike<unknown>);
  /** Says in the person's words why an answer did not come through, when the promise of `onAnswer` is rejected. It stands at the buttons. Without it, or when it gives undefined: "That did not work. Try again." */
  explain?: (error: unknown) => string | undefined;
  /** What a person writes is not an answer to this. With a MessageBar it goes to the bar's `onSend` as a message, and the question stays open. Elsewhere it leaves out "In my own words". */
  hideOwnWords?: boolean;
  /** In the box for one's own words, under the text: a Dictation. With a MessageBar the bar has it. */
  actions?: React.ReactNode;
  /** What was answered, and by whom: "Sent by Anna Lindqvist, 10:06". The question then folds to one line, and opens to show what it was about. */
  answer?: string;
  /** The answer was no, or none came in time. */
  declined?: boolean;
}

/** Sends one answer at a time. Gives what is on its way (the value of an option, "" for something else, or undefined), a function that says whether the answer came through, and why the last one did not. */
function useAnswering(onAnswer: NonNullable<QuestionProps["onAnswer"]>, explain: QuestionProps["explain"]) {
  const t = useStrings();
  const [problem, setProblem] = React.useState<string>();
  const [sending, setSending] = React.useState<string>();
  const here = React.useRef(true);
  React.useEffect(() => { here.current = true; return () => { here.current = false; }; }, []);
  const send = async (answer: QuestionAnswer, from: string) => {
    if (sending !== undefined) return false;
    const work = promised(onAnswer(answer));
    if (!work) return true;
    setSending(from);
    setProblem(undefined);
    /* When it fails it stays as it was, and says why where one pressed. */
    try { await work; return true; } catch (error) { if (here.current) setProblem(explain?.(error) ?? t.failed); return false; } finally { if (here.current) setSending(undefined); }
  };
  return [sending, send, problem] as const;
}

/** Why an answer did not come through, beside what was pressed. */
function Problem({ children }: { children: string | undefined }) {
  return children ? <p role="alert" className={cx(text.error, "adv:flex adv:w-full adv:items-start adv:gap-1.5 adv:wrap-anywhere")}><Icon name="error" size={16} />{children}</p> : null;
}

/** Each option as a button, the main one filled. */
function OptionButtons({ options, sending, off, size = "sm", onChoose }: { off?: boolean; size?: "sm" | "md"; options: QuestionOption[]; sending: string | undefined; onChoose: (value: string) => void }) {
  return <>{options.map((o) => <Button key={o.value} size={size} disabled={off} variant={o.accent ? "primary" : "secondary"} loading={sending === o.value} onClick={() => onChoose(o.value)}>{o.label}</Button>)}</>;
}

/** What both ways to answer have in common. What is chosen belongs to the Question, so it stays when a MessageBar comes or goes. */
interface WaysProps extends Pick<QuestionProps, "multiple"> {
  options: QuestionOption[];
  place: ElementRef<HTMLElement>;
  titleId: string;
  chosen: string[];
  setChosen: (values: string[]) => void;
}

/**
 * The answers where a MessageBar takes them: rows with their marks, over the field that is the last row. The bar has the button
 * that sends, so here one only chooses, and choosing brings the question to the field.
 */
function JoinedWays({ place, titleId, options, multiple, chosen, setChosen, off, busy, goTo, onSend }: WaysProps & { off: boolean; busy: boolean; goTo: () => void; onSend: () => void }) {
  const t = useStrings();
  const root = React.useRef<HTMLDivElement>(null);
  useKeepPlace(root, () => place.current, true);
  const Mark = multiple ? CheckMark : RadioMark;
  const choose = (values: string[]) => { setChosen(values); goTo(); };
  /* Without choosing first: one answer is named on the button of the bar. */
  const rows = options.length > 1 && options.map((o) => (
    <label key={o.value} className={cx(motion, hoverQuiet, "adv:-mx-2.5 adv:not-first:-mt-2 adv:flex adv:min-h-(--adv-control-md) adv:min-w-0 adv:cursor-pointer adv:items-start adv:gap-3 adv:rounded-(--adv-shape-control) adv:px-2.5 adv:py-[calc((var(--adv-control-md)-1lh)/2)] adv:type-body-ui adv:text-ink adv:has-data-disabled:cursor-not-allowed adv:has-data-disabled:text-ink-muted adv:pointer-coarse:min-h-(--adv-control-lg) adv:pointer-coarse:py-[calc((var(--adv-control-lg)-1lh)/2)]")}>
      <Mark value={o.value} />
      <span className="adv:min-w-0 adv:wrap-anywhere"><span className="adv:flex adv:flex-wrap adv:items-center adv:gap-x-3"><span className="adv:min-w-0">{o.label}</span>{o.accent && <span className="adv:-my-px adv:flex adv:h-6 adv:flex-none adv:items-center"><Tag>{t.suggested}</Tag></span>}</span>{o.description && <span className={cx("adv:block", text.help)}>{o.description}</span>}</span>
    </label>
  ));
  return (
    <div ref={root} className="adv:-mt-1.5 adv:flex adv:flex-col" onKeyDown={(event) => { if (sendsNow(event) && !(event.target as Element).closest("button:not([role])") && chosen.length > 0 && !off) { event.preventDefault(); onSend(); } }}>
      {rows && (multiple
        ? <CheckboxGroup value={chosen} onValueChange={choose} disabled={busy} aria-labelledby={titleId}>{rows}</CheckboxGroup>
        : <RadioGroup value={off ? null : chosen[0] ?? null} onValueChange={(value) => choose([value as string])} disabled={off || busy} aria-labelledby={titleId} aria-describedby={off ? `${titleId}-away` : undefined}>{rows}</RadioGroup>)}
      {off && <span id={`${titleId}-away`} className="adv:sr-only">{t.clearToAnswer}</span>}
      {/* With a keyboard the field can be many stops away. This leads to it, and shows when it has the focus. */}
      <button type="button" aria-describedby={titleId} onClick={() => { goTo(); place.current?.closest("[data-adv-page]")?.querySelector<HTMLElement>("[data-adv-message-bar] textarea")?.focus({ preventScroll: true }); }}
        className={cx(actionShape, text.action, focusRing, "adv:bg-surface-subtle adv:text-ink adv:sr-only adv:focus-visible:not-sr-only adv:focus-visible:mb-2 adv:focus-visible:min-h-(--adv-control-sm) adv:focus-visible:w-fit adv:focus-visible:px-3.5 adv:focus-visible:py-1 adv:border-0")}>{t.answer}</button>
    </div>
  );
}

/** The ways to answer in the question itself. They go when it is answered, and whoever answered is kept at the question. */
function Ways({ place, titleId, options, multiple, hideOwnWords, actions, chosen, setChosen, sending, answerWith }: WaysProps & Pick<QuestionProps, "hideOwnWords" | "actions"> & { sending: string | undefined; answerWith: (answer: QuestionAnswer, from: string) => Promise<boolean> }) {
  const t = useStrings();
  const root = React.useRef<HTMLDivElement>(null);
  const box = React.useRef<HTMLTextAreaElement>(null);
  const [own, setOwn] = React.useState("");
  /* A question without options is answered in words, so the box is there from the start. */
  const [writing, setWriting] = React.useState(options.length === 0 && !hideOwnWords);
  useKeepPlace(root, () => place.current, true);
  /* Only what is in sight is sent. */
  const words = writing ? own.trim() : "";
  const choose = (value: string) => void answerWith({ values: [value], text: "" }, value);
  const ready = words !== "" || (!!multiple && chosen.length > 0);
  const sendOwn = () => { if (ready) void answerWith({ values: multiple ? options.map((o) => o.value).filter((value) => chosen.includes(value)) : [], text: words }, ""); };
  const rows = options.some((o) => o.description);
  const toggle = () => { setWriting(!writing); if (!writing) requestAnimationFrame(() => box.current?.focus()); };
  return (
    <div ref={root} className="adv:flex adv:flex-col adv:gap-3">
      {multiple ? (
        <CheckboxGroup value={chosen} onValueChange={setChosen} aria-labelledby={titleId}>
          {options.map((o) => <Checkbox key={o.value} value={o.value} label={o.label} description={o.description} />)}
        </CheckboxGroup>
      ) : rows && (
        <List>
          {options.map((o) => (
            <ListItem key={o.value} whole title={o.label} description={o.description} onClick={() => choose(o.value)}
              trailing={sending === o.value ? <Spinner label={t.working} /> : o.accent ? <Tag>{t.suggested}</Tag> : undefined} />
          ))}
        </List>
      )}
      {writing && <Textarea ref={box} rows={2} aria-label={t.ownWords} placeholder={t.ownWords} value={own} readOnly={sending !== undefined} actions={actions}
        onChange={(event) => setOwn(event.target.value)} onKeyDown={(event) => { if (sendsNow(event)) { event.preventDefault(); sendOwn(); } }} />}
      {(!rows || multiple || writing || !hideOwnWords) && <div className={cx(actionRow, "adv:justify-end")}>
        {/* At the other side from the answers, so that it is not taken for one of them. One button, so the focus stays on the way back. */}
        {options.length > 0 && !hideOwnWords && <span className="adv:mr-auto adv:-ml-3"><Button size="sm" variant="ghost" icon={writing ? "arrow_back" : "edit"} disabled={sending !== undefined} onClick={toggle}>{writing ? t.back : t.ownWords}</Button></span>}
        {/* Not while one writes: a "Send" beside the box would be taken for sending the words. */}
        {!multiple && !rows && !writing && <OptionButtons options={options} sending={sending} onChoose={choose} />}
        {(writing || multiple) && <Button size="sm" disabled={!ready} loading={sending === ""} onClick={sendOwn}>{t.answer}</Button>}
      </div>}
    </div>
  );
}

export interface AnswersProps extends PartProps {
  /** The question they answer, in the words of the Question: "Send the draft to Lars Holm?". Shown, because the Question itself may be scrolled away. */
  title: string;
  /** The answers to choose from, the main one last. Two or three with a short label. A `description` is not shown here. */
  options: QuestionOption[];
  /** Called with the option, in the same form as from a Question. `text` is always "": words come from the MessageBar's `onSend`. Return a promise to show that it is on its way. */
  onAnswer: NonNullable<QuestionProps["onAnswer"]>;
  /** Says why an answer did not come through, as on a Question. */
  explain?: QuestionProps["explain"];
}

/**
 * An open Question with its answers as buttons, in the box of a MessageBar (`actionsAbove`), where they stay in sight while
 * the person reads. The field under them is for one's own words. While there is a message in it, and for a second after it is
 * sent, the answers are off, so that nobody approves something when they meant to send what they wrote.
 */
export function Answers({ title, options, onAnswer, explain, ...rest }: AnswersProps) {
  const t = useStrings();
  const id = React.useId();
  const root = React.useRef<HTMLDivElement>(null);
  const [sending, answerWith, problem] = useAnswering(onAnswer, explain);
  const away = React.useContext(UnsentContext) && sending === undefined;
  useKeepPlace(root, () => root.current?.parentElement);
  const one = options.length === 1;
  return (
    <div ref={root} role="group" aria-labelledby={id} aria-describedby={away ? `${id}-away` : undefined} data-adv-answers className="adv:flex adv:w-full adv:min-w-0 adv:flex-wrap adv:items-center adv:gap-x-4 adv:gap-y-1" {...own(rest)}>
      <span id={id} className={cx(longWords, "adv:line-clamp-2 adv:min-w-0 adv:pl-(--adv-write-side) adv:type-body-sm adv:font-medium", one ? "adv:flex-[1_1_8rem]" : "adv:flex-[1_1_16rem] adv:@max-regular:my-1.5")}>{title}</span>
      {away && <span id={`${id}-away`} className="adv:sr-only">{t.clearToAnswer}</span>}
      <span className={cx(actionRow, "adv:ml-auto adv:justify-end", !one && "adv:@max-regular:w-full adv:@max-regular:[&>*]:flex-[1_1_auto]")}><OptionButtons options={options} sending={sending} off={away} size="md" onChoose={(value) => void answerWith({ values: [value], text: "" }, value)} /></span>
      <Problem>{problem}</Problem>
    </div>
  );
}

/**
 * Work that waits for a person: a step to approve, or something only they know. They choose one of the options, or answer in
 * their own words. Once it is answered, it says what the answer was. In a Page with a MessageBar it scrolls to the field and becomes one
 * box with it: the field is the last row, for something else, and the button beside it sends the answer.
 */
export function Question({ title, description, icon = "help", children, options, multiple, hideOwnWords, onAnswer, explain, actions, answer, declined, ...rest }: QuestionProps) {
  const id = React.useId();
  const root = React.useRef<HTMLDivElement>(null);
  /* It folds to its answer, and makes room for one's own words. */
  const card = useMergedRef<HTMLDivElement>(root, useSmoothHeight<HTMLDivElement>({ swaps: true }));
  const [chosen, setChosen] = React.useState<string[]>([]);
  const [sending, answerWith, problem] = useAnswering(onAnswer ?? (() => {}), explain);
  const ways = options ?? [];
  const only = ways.length === 1 && !multiple ? ways[0] : undefined;
  const reply = (words: string) => answerWith({ values: words && !multiple ? [] : ways.map((o) => o.value).filter((value) => value === only?.value || chosen.includes(value)), text: words }, "");
  const { joins, held, goTo } = useAsked(id, root, onAnswer && answer === undefined
    ? { title, only: only?.label, options: ways.length > 0, words: !hideOwnWords, ready: chosen.length > 0, sending: sending !== undefined, answer: reply } : undefined);
  const about = children != null && children !== false && <div className={cx("adv:min-w-0 adv:type-body-ui", blocks(children, innerRhythm))}>{datesIn(children)}</div>;
  const line = answer !== undefined && (
    <span className={titleLines}>
      <span id={id} className={cx(text.muted, "adv:type-body-sm adv:wrap-anywhere")}>{title}</span>
      <span className="adv:type-body-ui adv:font-medium adv:wrap-anywhere">{keepDates(answer)}</span>
    </span>
  );
  const sign = <span aria-hidden className={firstLine}><Icon name={declined ? "block" : "check"} /></span>;
  return (
    <div ref={card} role="group" aria-labelledby={id} data-adv-joins={joins ? "" : undefined}
      onClick={joins ? (event) => { if (!(event.target as Element).closest("a,button,label,input,summary,[role=radio],[role=checkbox]") && !window.getSelection()?.toString()) goTo(); } : undefined}
      className={cx("adv:w-full adv:min-w-0 adv:border adv:border-edge adv:border-t-(--adv-panel-top) adv:p-4 adv:text-ink adv:shadow-(--adv-shadow-panel)", joinedCard, joins && "adv:pb-2")} {...own(rest)}>
      <span role="status" className="adv:sr-only">{answer}</span>
      {line ? (
        about
          ? <Collapsible><CollapsibleTrigger variant="row">{sign}{line}</CollapsibleTrigger><CollapsibleContent><div className="adv:pt-4">{about}</div></CollapsibleContent></Collapsible>
          : <div className="adv:flex adv:items-start adv:gap-3">{sign}{line}</div>
      ) : (
        <div className="adv:flex adv:flex-col adv:gap-4">
          <div className="adv:flex adv:items-start adv:gap-3">
            {/* Over the field, the title, the marks and the pencil of the field stand under each other. */}
            {!joins && <span aria-hidden className={firstLine}><Icon name={icon} /></span>}
            <span className={titleLines}>
              <span id={id} role="status" className={cx(longWords, "adv:type-body-ui adv:font-bold")}>{title}</span>
              {description && <span className={cx(text.muted, "adv:type-body-sm adv:wrap-anywhere")}>{keepDates(description)}</span>}
            </span>
          </div>
          {about}
          {onAnswer && (joins
            ? <JoinedWays place={root} titleId={id} options={ways} multiple={multiple} chosen={chosen} setChosen={setChosen} off={held && !multiple} busy={sending !== undefined} goTo={goTo} onSend={() => void reply("")} />
            : <Ways place={root} titleId={id} options={ways} multiple={multiple} hideOwnWords={hideOwnWords} actions={actions} chosen={chosen} setChosen={setChosen} sending={sending} answerWith={answerWith} />)}
          <Problem>{problem}</Problem>
        </div>
      )}
    </div>
  );
}
