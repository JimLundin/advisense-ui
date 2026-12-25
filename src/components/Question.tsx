import * as React from "react";
import { cx, text, longWords, innerRhythm, actionRow, firstLine, titleLines } from "../recipes";
import { own, type PartProps } from "../lock";
import { keepDates, datesIn, blocks } from "../content";
import { promised, sendsNow, type ElementRef } from "../hooks";
import { UnsentContext } from "../contexts";
import { useKeepPlace } from "../focus";
import { useStrings } from "../provider";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./Accordion";
import { Button } from "./Button";
import { Checkbox, CheckboxGroup } from "./Choice";
import { Spinner } from "./Feedback";
import { Icon } from "./Icon";
import { Textarea } from "./Input";
import { List, ListItem } from "./List";
import { Tag } from "./Tag";

/** One way to answer a Question. */
export interface QuestionOption {
  /** What `onAnswer` reports. */
  value: string;
  /** The answer in a few words, a verb where something will happen: "Send", "Don’t send", "Ask Erik first". */
  label: string;
  /** What it leads to, in one line. */
  description?: string;
  /** The one that is suggested, or the main step: the filled button, or a "Suggested" beside it. */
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
  /** Material Symbols name for what it is about: "mail", "terminal". Default "help". */
  icon?: string;
  /** What it is about, exactly: Facts, a FileDiff, a CodeBlock. */
  children?: React.ReactNode;
  /** The answers to choose from, the main one last. Two to four. Without a description on any of them they are buttons on one line, otherwise rows. */
  options?: QuestionOption[];
  /** Several can be chosen, and are sent together. */
  multiple?: boolean;
  /** Called with the answer: an option, or the person's own words, which they can always give instead. Return a promise to show that it is on its way. */
  onAnswer?: ((answer: QuestionAnswer) => void) | ((answer: QuestionAnswer) => PromiseLike<unknown>);
  /** Leaves out "In my own words". Only where a MessageBar under the same conversation takes them, so that there is one place to write. */
  hideOwnWords?: boolean;
  /** In the box for one's own words, under the text: a Dictation. */
  actions?: React.ReactNode;
  /** What was answered, and by whom: "Sent by Anna Lindqvist, 10:06". The question then folds to one line, and opens to show what it was about. */
  answer?: string;
  /** The answer was no, or none came in time. */
  declined?: boolean;
}

/** Sends one answer at a time. Gives what is on its way: the value of an option, "" for something else, or undefined. */
function useAnswering(onAnswer: NonNullable<QuestionProps["onAnswer"]>) {
  const [sending, setSending] = React.useState<string>();
  const here = React.useRef(true);
  React.useEffect(() => { here.current = true; return () => { here.current = false; }; }, []);
  const send = async (answer: QuestionAnswer, from: string) => {
    if (sending !== undefined) return;
    const work = promised(onAnswer(answer));
    if (!work) return;
    setSending(from);
    try { await work; } catch { /* It stays as it was, and the app says why. */ } finally { if (here.current) setSending(undefined); }
  };
  return [sending, send] as const;
}

/** Each option as a button, the main one filled. */
function OptionButtons({ options, sending, onChoose }: { options: QuestionOption[]; sending: string | undefined; onChoose: (value: string) => void }) {
  return <>{options.map((o) => <Button key={o.value} size="sm" variant={o.accent ? "primary" : "secondary"} loading={sending === o.value} onClick={() => onChoose(o.value)}>{o.label}</Button>)}</>;
}

/** The ways to answer. They go when the question is answered, and whoever answered is kept at the question. */
function Ways({ place, titleId, options = [], multiple, hideOwnWords, onAnswer, actions }: Pick<QuestionProps, "options" | "multiple" | "hideOwnWords" | "actions"> & { place: ElementRef<HTMLElement>; titleId: string; onAnswer: NonNullable<QuestionProps["onAnswer"]> }) {
  const t = useStrings();
  const root = React.useRef<HTMLDivElement>(null);
  const box = React.useRef<HTMLTextAreaElement>(null);
  const [chosen, setChosen] = React.useState<string[]>([]);
  const [own, setOwn] = React.useState("");
  /* A question without options is answered in words, so the box is there from the start. */
  const [writing, setWriting] = React.useState(options.length === 0 && !hideOwnWords);
  const [sending, answerWith] = useAnswering(onAnswer);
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
}

/**
 * The answers to an open Question as buttons, above the box of a MessageBar (`actionsAbove`), where they stay in sight while
 * the person reads. While there is a message in the box they are put away, so that nobody approves something when they meant
 * to send what they wrote. A single answer stands on the line of the box on a phone too, without the title.
 */
export function Answers({ title, options, onAnswer, ...rest }: AnswersProps) {
  const t = useStrings();
  const id = React.useId();
  const root = React.useRef<HTMLDivElement>(null);
  const [sending, answerWith] = useAnswering(onAnswer);
  const away = React.useContext(UnsentContext) && sending === undefined;
  useKeepPlace(root, () => root.current?.parentElement);
  /* One answer says by itself what it does, so in a narrow place it stands on the line of the box, without the question (MessageBar). */
  const one = options.length === 1;
  return (
    <div ref={root} role="group" aria-labelledby={id} data-adv-one={one ? "" : undefined} className={cx("adv:flex adv:min-w-0 adv:flex-[1_1_auto] adv:flex-wrap adv:items-center adv:gap-x-4 adv:gap-y-2 adv:pr-0.75 adv:pl-(--adv-write-side) adv:pointer-coarse:pr-0", one ? "adv:@max-regular:p-0" : "adv:@max-regular:pt-2")} {...own(rest)}>
      <span id={id} className={cx(longWords, "adv:line-clamp-2 adv:min-w-0 adv:flex-auto adv:type-body-sm adv:font-medium", one && "adv:@max-regular:sr-only")}>{title}</span>
      {/* Both in one place, and the one that is away keeps its room, so that nothing moves when someone starts to write. */}
      <span className="adv:grid adv:max-w-full adv:items-center">
        <span className={cx(actionRow, "adv:col-start-1 adv:row-start-1 adv:@regular:justify-self-end", away && "adv:invisible")}><OptionButtons options={options} sending={sending} onChoose={(value) => void answerWith({ values: [value], text: "" }, value)} /></span>
        <span className={cx(text.muted, "adv:col-start-1 adv:row-start-1 adv:type-body-sm", !away && "adv:invisible", one && "adv:@max-regular:hidden")}>{t.clearToAnswer}</span>
      </span>
    </div>
  );
}

/**
 * Work that waits for a person: a step to approve, or something only they know. They choose one of the options, or answer in
 * their own words. Once it is answered, it says what the answer was.
 */
export function Question({ title, description, icon = "help", children, options, multiple, hideOwnWords, onAnswer, actions, answer, declined, ...rest }: QuestionProps) {
  const id = React.useId();
  const root = React.useRef<HTMLDivElement>(null);
  const about = children != null && children !== false && <div className={cx("adv:min-w-0 adv:type-body-ui", blocks(children, innerRhythm))}>{datesIn(children)}</div>;
  const line = answer !== undefined && (
    <span className={titleLines}>
      <span id={id} className={cx(text.muted, "adv:type-body-sm adv:wrap-anywhere")}>{title}</span>
      <span className="adv:type-body-ui adv:font-medium adv:wrap-anywhere">{keepDates(answer)}</span>
    </span>
  );
  const sign = <span aria-hidden className={firstLine}><Icon name={declined ? "block" : "check"} /></span>;
  return (
    <div ref={root} role="group" aria-labelledby={id} className="adv:w-full adv:min-w-0 adv:rounded-(--adv-shape-surface) adv:border adv:border-edge adv:border-t-(--adv-panel-top) adv:bg-panel adv:p-4 adv:text-ink adv:shadow-(--adv-shadow-panel)" {...own(rest)}>
      <span role="status" className="adv:sr-only">{answer}</span>
      {line ? (
        about
          ? <Collapsible><CollapsibleTrigger variant="row">{sign}{line}</CollapsibleTrigger><CollapsibleContent><div className="adv:pt-4">{about}</div></CollapsibleContent></Collapsible>
          : <div className="adv:flex adv:items-start adv:gap-3">{sign}{line}</div>
      ) : (
        <div className="adv:flex adv:flex-col adv:gap-4">
          <div className="adv:flex adv:items-start adv:gap-3">
            <span aria-hidden className={firstLine}><Icon name={icon} /></span>
            <span className={titleLines}>
              <span id={id} role="status" className={cx(longWords, "adv:type-body-ui adv:font-bold")}>{title}</span>
              {description && <span className={cx(text.muted, "adv:type-body-sm")}>{keepDates(description)}</span>}
            </span>
          </div>
          {about}
          {onAnswer && <Ways place={root} titleId={id} options={options} multiple={multiple} hideOwnWords={hideOwnWords} onAnswer={onAnswer} actions={actions} />}
        </div>
      )}
    </div>
  );
}
