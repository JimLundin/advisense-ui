/**
 * Filling in a form from words (FormFill in the Form). Every control of ours tells the Form around it what it is, what it holds and how to
 * change it, so a form can describe itself to an AI and take its answer without a line from the app. Nothing here draws or calls anything.
 */
import * as React from "react";
import { flushSync } from "react-dom";
import { useLayout } from "./hooks";

/* ---------- What the app sees ---------- */

/** One choice of a field. */
export interface FillOption {
  /** What to answer with. */
  value: string;
  /** What the person sees. */
  label: string;
  /** The quiet line under it. */
  description?: string;
}

/** One field of a form, as an AI has to know it. Plain data, ready for `JSON.stringify`. */
export interface FillField {
  /** Its key in the answer: the `name` of the field, or one made from its label. */
  name: string;
  /** What the person sees above it. */
  label: string;
  /** The group it is in: the legend of its Fieldset, or the label of the Field around several choices. */
  group?: string;
  /** Its help text. */
  description?: string;
  /** What the answer has to be. text: a string. number: a number. range: two numbers. yesNo: true or false. choice: the `value` of an option. choices: a list of them. date: "2026-12-21". dateRange: "2027-01-01/2027-03-31". */
  type: "text" | "number" | "range" | "yesNo" | "choice" | "choices" | "date" | "dateRange";
  /** What it holds now, in the same form. `null` when it is empty. */
  value: unknown;
  /** The choices there are, at most 200. */
  options?: FillOption[];
  /** There are more choices than those in `options`. One of them can be answered with its label. */
  moreOptions?: boolean;
  /** The kind of text, from the input: "email", "url", "tel", "time", or "multiline" for a Textarea. */
  format?: string;
  /** What stands beside it in the box: "SEK", "kg". */
  unit?: string;
  /** The form can't be sent without it. */
  required?: boolean;
  /** The lowest number. */
  min?: number;
  /** The highest number. */
  max?: number;
  /** The most characters. */
  maxLength?: number;
}

/** What a person asked for, and the form as it is at that moment. */
export interface FillRequest {
  /** What they wrote or said. */
  text: string;
  /** Every field that can be filled in. Passwords, one-time codes, card numbers, files and fields with `hideFill` are not in it. */
  fields: FillField[];
  /** What was asked and answered before in this form, oldest first, so that "the other one" can be understood. */
  earlier: { text: string; message?: string }[];
  /** Aborted when the person stops it or leaves the form: pass it on to `fetch`. */
  signal: AbortSignal;
}

/** What the AI made of it. */
export interface FillAnswer {
  /** The new values by `name`, for the fields to change and no others. `null` empties a field. What a field can't hold is left out, and the person is told. */
  values?: Record<string, unknown>;
  /** A short word to the person, shown under the box: a question when something is unclear, or what could not be placed. */
  message?: string;
}

/** Asks the app's AI to fill in a form. */
export type FillHandler = (request: FillRequest) => PromiseLike<FillAnswer>;

/* ---------- Where a control stands ---------- */

/** The Field or Fieldset around a control: it names the control and shows the mark. */
export interface FillPlace {
  id: string;
  label: string;
  description?: string;
  name?: string;
  group?: string;
  /** Nothing in it can be changed now. */
  off?: boolean;
  /** The AI neither sees nor fills it. */
  hide?: boolean;
}
export const FillPlaceContext = React.createContext<FillPlace | null>(null);

/** What a control says about itself. Made anew on every render, so it always knows the props of now. */
export interface FillControl extends Omit<Partial<FillField>, "type" | "value" | "options"> {
  type: FillField["type"];
  /** Disabled, read-only, or not for others to see. */
  off?: boolean;
  /** What it holds, in the form of the answer. */
  read: () => unknown;
  /** Takes a value from the answer. False when it can't hold it. */
  write: (value: unknown) => boolean;
  options?: () => FillOption[];
  /** Has a label of its own, and shows the mark beside it. */
  ownLabel?: boolean;
  /** What only the page knows, looked up when it is asked for: a label elsewhere, the unit beside it. */
  look?: () => Partial<FillField>;
}

interface Entry { mark: string; place: FillPlace | null; control: FillControl }

/** The controls of one Form, and which of them were filled in and not touched since. */
export function createFormControls() {
  const entries = new Set<{ current: Entry }>();
  const heard = new Set<() => void>();
  let marks: ReadonlySet<string> = new Set();
  let writing = false;
  const tell = () => { for (const hear of heard) hear(); };
  const setMarks = (next: ReadonlySet<string>) => { marks = next; tell(); };
  const usable = ({ control, place }: Entry) => !control.off && !place?.off && !place?.hide;
  return {
    subscribe: (hear: () => void) => { heard.add(hear); return () => { heard.delete(hear); }; },
    add: (entry: { current: Entry }) => { entries.add(entry); tell(); return () => { entries.delete(entry); tell(); }; },
    count: () => [...entries].filter((entry) => usable(entry.current)).length,
    changed: tell,
    marked: (mark: string) => marks.has(mark),
    /** The person changed it: it is theirs now. */
    touched: (mark: string) => { if (!writing && marks.has(mark)) setMarks(new Set([...marks].filter((m) => m !== mark))); },
    unmark: () => { if (marks.size) setMarks(new Set()); },
    mark: (more: Iterable<string>) => setMarks(new Set([...marks, ...more])),
    /** The fields as they are, each with the control behind it. */
    fields: (): { info: FillField; entry: { current: Entry } }[] => {
      const taken = new Set<string>();
      return [...entries].filter((entry) => usable(entry.current)).flatMap((entry) => {
        const { control, place } = entry.current;
        const { off: _off, read, write: _write, options, ownLabel, look, type, name, label: given, ...rest } = control;
        const { label: found, ...seen } = look?.() ?? {};
        const label = (ownLabel ? given : place?.label ?? given) ?? found;
        /* Nobody could say what belongs in it. */
        if (!label) return [];
        const base = name ?? (ownLabel ? undefined : place?.name) ?? (label.toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}]+/gu, "_").replace(/^_|_$/g, "") || "field");
        let key = base;
        for (let n = 2; taken.has(key); n++) key = `${base}_${n}`;
        taken.add(key);
        const all = options?.();
        const info: FillField = {
          name: key, label, type, value: read(), ...rest, ...seen,
          group: ownLabel ? place?.label : place?.group,
          description: rest.description ?? (ownLabel ? undefined : place?.description),
          ...(all && { options: all.slice(0, MOST_OPTIONS), ...(all.length > MOST_OPTIONS && { moreOptions: true }) }),
        };
        for (const prop of Object.keys(info) as (keyof FillField)[]) if (info[prop] === undefined) delete info[prop];
        return [{ info, entry }];
      });
    },
    /** Writes one value, and draws it before the next: an app that keeps the whole form in one object must see each change on its own. */
    write: ({ current }: { current: Entry }, value: unknown): boolean => {
      let fits = false;
      writing = true;
      try { flushSync(() => { fits = current.control.write(value); }); } finally { writing = false; }
      return fits;
    },
    has: (entry: { current: Entry }) => entries.has(entry),
  };
}
export type FormControls = ReturnType<typeof createFormControls>;
const MOST_OPTIONS = 200;

export const FormControlsContext = React.createContext<FormControls | null>(null);

const never = () => () => {};
/** Whether this place was filled in for the person, and they have not changed it since. */
export function useFilled(mark: string): boolean {
  const controls = React.useContext(FormControlsContext);
  const now = () => controls?.marked(mark) ?? false;
  return React.useSyncExternalStore(controls?.subscribe ?? never, now, () => false);
}

/** Tells the Form around a control about it. Returns what to call when the person changes the value, and whether to show the mark (only for a control with a label of its own). */
export function useFillable(control: FillControl): { touched: () => void; filled: boolean } {
  const controls = React.useContext(FormControlsContext);
  const place = React.useContext(FillPlaceContext);
  const own = React.useId();
  const mark = control.ownLabel || !place ? own : place.id;
  const entry = React.useRef<Entry>({ mark, place, control });
  entry.current = { mark, place, control };
  useLayout(() => controls?.add(entry), [controls]);
  const off = control.off || place?.off || place?.hide;
  /* The Form shows the box only while there is something to fill in. */
  useLayout(() => controls?.changed(), [controls, off]);
  const touched = React.useCallback(() => controls?.touched(entry.current.mark), [controls]);
  return { touched, filled: useFilled(own) };
}

/* ---------- Values ---------- */

/** What Base UI passes along with a change: here the change comes from no press or key. */
interface ChangeDetails { isCanceled: boolean }
export function filledIn() {
  let canceled = false, passed = false;
  return {
    reason: "none", event: new Event("change"), trigger: undefined,
    cancel: () => { canceled = true; }, allowPropagation: () => { passed = true; },
    get isCanceled() { return canceled; }, get isPropagationAllowed() { return passed; },
  };
}

/**
 * The value of a control that Base UI would otherwise keep to itself, so that it can also be filled in. The app may own it (`value`), and
 * may refuse a change (`details.cancel()`), as with Base UI. `touch` is told of a change by the person.
 */
export function useOwnValue<T>(value: T | undefined, initial: T, onChange: ((next: never, details: never) => void) | undefined) {
  const [inner, setInner] = React.useState<T>(initial);
  const set = (next: T, details: ChangeDetails) => {
    (onChange as ((next: T, details: ChangeDetails) => void) | undefined)?.(next, details);
    if (!details.isCanceled && value === undefined) setInner(next);
  };
  return { value: value === undefined ? inner : value, set, fill: (next: T) => set(next, filledIn()) };
}

/** Types into a native input as a person would: React and Base UI hear of it, and so does the app. */
export function typeInto(input: HTMLInputElement | HTMLTextAreaElement, value: string): void {
  const kind = input instanceof HTMLTextAreaElement ? HTMLTextAreaElement : HTMLInputElement;
  Object.getOwnPropertyDescriptor(kind.prototype, "value")!.set!.call(input, value);
  input.dispatchEvent(new Event("input", { bubbles: true }));
}

/** The input of a given type that Base UI puts right after a control, out of sight. */
export function inputAfter(el: Element | null | undefined, type: string): HTMLInputElement | undefined {
  for (let next = el?.nextElementSibling; next; next = next.nextElementSibling) if (next instanceof HTMLInputElement && next.type === type) return next;
  return undefined;
}

/** A number from an answer, where the field can hold it. */
export function numberFrom(value: unknown, min = -Infinity, max = Infinity): number | undefined {
  const n = typeof value === "number" ? value : typeof value === "string" && value.trim() ? Number(value) : NaN;
  return Number.isFinite(n) && n >= min && n <= max ? n : undefined;
}

/** A choice with what the app calls it. */
export interface Choice<T> extends FillOption { item: T }

/** The one meant by an answer: by its value, or by its name as a person would say it. */
export function choiceFor<T>(choices: Choice<T>[], answer: unknown): Choice<T> | undefined {
  const said = String(answer).trim();
  return choices.find((c) => c.value === said) ?? choices.find((c) => c.label.trim().toLowerCase() === said.toLowerCase());
}
/** The same for a list of answers. Undefined when one of them is not there: half a list would look whole. */
export function choicesFor<T>(choices: Choice<T>[], answer: unknown): Choice<T>[] | undefined {
  const found = (Array.isArray(answer) ? answer : [answer]).map((one) => choiceFor(choices, one));
  return found.every((c) => c !== undefined) ? [...new Set(found)] : undefined;
}
export const toOptions = <T>(choices: Choice<T>[]): FillOption[] => choices.map(({ value, label, description }) => ({ value, label, ...(description && { description }) }));

/** What a list item is called in data: its own `value` when it is an object. */
export const itemKey = (item: unknown): string => String(typeof item === "object" && item !== null && "value" in item ? (item).value : item);

/** Options that draw themselves (Radio, Checkbox in a group, ToggleGroupItem) and tell their group what they are. */
type Told = Set<{ current: Choice<unknown> | undefined }>;
export const ChoicesContext = React.createContext<Told | null>(null);
export function useChoices(): [Told, () => Choice<unknown>[]] {
  const [told] = React.useState<Told>(() => new Set());
  return [told, () => [...told].flatMap((c) => c.current ?? [])];
}
export function useTellChoice(choice: Choice<unknown> | undefined): void {
  const group = React.useContext(ChoicesContext);
  const latest = React.useRef(choice);
  latest.current = choice;
  useLayout(() => { group?.add(latest); return () => { group?.delete(latest); }; }, [group]);
}

/** What an app needs to record speech, as Dictation takes it. */
export interface Recorder {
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
