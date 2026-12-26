/**
 * App-wide settings, given once at the root: the link component of the app's router, and the words the library
 * itself puts on screen. Both have defaults (a plain <a>, English), so the provider is optional.
 */
import * as React from "react";
import { useScrollbars } from "./measure";
import type { FillHandler, Recorder } from "./filling";

/** A link as the app's router draws it. It receives `href` and every anchor prop, and must pass them all on. */
export type LinkComponent = React.ElementType<React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }>;

/** Every word the library shows or announces by itself. Labels the app gives as props are not here. */
export interface Strings {
  /** BCP 47 locale for dates and numbers the library formats: "en-GB", "sv-SE"… */
  locale: string;
  home: string;
  /** AppShell: the button that opens the search, the menu of apps, the person's menu when the app gives no name, the first app, and the last item of the person's menu. */
  openSearch: string;
  yourApps: string;
  yourAccount: string;
  homeApp: string;
  signOut: string;
  /** Loaded and DeadEnd: what could not be read, what may be old, and the ways on. */
  notRead: string;
  mayBeOld: string;
  tryAgain: string;
  toHome: string;
  deadEnd: Record<"noAccess" | "notFound" | "error", { title: string; description: string }>;
  /** Age: how long ago something was. */
  age: { now: string; minutes: (count: number) => string; hours: (count: number) => string; days: (count: number) => string };
  menu: string;
  more: string;
  mainNavigation: string;
  sections: string;
  sidebar: string;
  /** The button that folds the side column into the rail, and the one that brings it back. */
  collapseSidebar: string;
  expandSidebar: string;
  skipToContent: string;
  breadcrumb: string;
  pagination: string;
  previousPage: string;
  nextPage: string;
  pageOf: (page: number, count: number) => string;
  close: string;
  cancel: string;
  dismiss: string;
  back: string;
  optional: string;
  decrease: string;
  increase: string;
  characterOf: (index: number, length: number) => string;
  clear: string;
  openList: string;
  remove: (label: string) => string;
  /** Board: the heading of a card's menu, and what a screen reader hears after a move. */
  moveTo: string;
  movedTo: (title: string, column: string) => string;
  noResults: string;
  noData: string;
  search: string;
  commandPalette: string;
  /** Command with `onAsk`: the heading over what was written, as work for an agent. */
  askAgent: string;
  toMove: string;
  toRun: string;
  toClose: string;
  working: string;
  loading: string;
  /** Entry and Message: the text is still being written; Message: it is whole. */
  writing: string;
  written: string;
  /** CopyButton: its name, what a screen reader hears after a press, and its name on a titled CodeBlock. */
  copy: string;
  copied: string;
  copyFailed: string;
  copyNamed: (title: string) => string;
  /** Question (with `back`): the box for an answer that is not one of the options, the button that sends it, and the mark on the option to prefer. */
  ownWords: string;
  answer: string;
  suggested: string;
  /** Question with a MessageBar under it: the field for an answer that is not one of the options, or for one without options; the button that sends what is chosen; and the way to a question that is scrolled away. */
  somethingElse: string;
  yourAnswer: string;
  sendChoice: string;
  answerTo: (title: string) => string;
  questionsWait: (count: number) => string;
  /** Answers above a MessageBar with a message in it: why the buttons are away, and how to get them back. */
  clearToAnswer: string;
  /** MessageBar: stops the one who answers, and leads to the newest message. */
  stop: string;
  toNewest: string;
  send: string;
  failed: string;
  tableTools: string;
  selectAllRows: string;
  selectRow: string;
  selectedOf: (selected: number, total: number) => string;
  total: string;
  totalOf: (rows: number) => string;
  today: string;
  month: string;
  year: string;
  previousMonth: string;
  nextMonth: string;
  selected: string;
  datePlaceholder: string;
  dateRangePlaceholder: string;
  /** Facts: before the old value and the new one of a change, for screen readers. */
  valueBefore: string;
  valueAfter: string;
  /** FileDiff: the columns that only screen readers get, and what happened to a line or a file. */
  lineBefore: string;
  lineAfter: string;
  change: string;
  code: string;
  added: string;
  removed: string;
  linesAdded: (count: number) => string;
  linesRemoved: (count: number) => string;
  fileNew: string;
  fileDeleted: string;
  fileRenamed: string;
  fileBinary: string;
  fileUnchanged: string;
  fileCutOff: string;
  showAllLines: (count: string) => string;
  /** NodeGraph: a link, for screen readers. Markdown: a graph without a title, and one that is still being written. */
  linkedTo: (from: string, to: string, label?: string) => string;
  graphOf: (count: number) => string;
  graphComing: string;
  /** Citation: its name, from the numbers in it ("1–3, 5") and how many they are. */
  sourcesNamed: (numbers: string, count: number) => string;
  /** Matrix: the rating in a square, and the line about what has no place in it. */
  rating: { critical: string; high: string; medium: string; low: string };
  notInMatrix: (count: number) => string;
  /** Dictation: its buttons, what it is doing, and what went wrong. */
  dictation: {
    start: string; done: string; discard: string; again: string; listening: string; writing: string; added: string;
    blocked: string; missing: string; notStarted: string; notWritten: string; nothingHeard: string;
    /** After "blocked" and "notWritten", where there is room. */
    allow: string; kept: string;
  };
  /** Form with `onFill`: the box one writes or talks to, what happened, and the mark on a field that was filled in. */
  fill: {
    open: string; change: string; talk: string; label: string; more: string; reply: string; count: (count: number) => string; start: string; working: string; undo: string; undone: string; mark: string;
    filled: (count: number) => string; nothing: string; leftOut: (labels: string[]) => string; failed: string;
  };
  tagline: string;
  /** WorkStatus, TimelineItem, Plan: how far a piece of work or a step has come. */
  state: { suggested: string; waiting: string; asking: string; running: string; done: string; flagged: string; skipped: string; failed: string; stopped: string };
  /** Plan: the line under its label. */
  plan: {
    suggested: (count: number) => string; steps: (count: number) => string; at: (step: number, count: number) => string;
    failedAt: (step: number, count: number) => string; stoppedAt: (step: number, count: number) => string;
    flagged: (count: number) => string; skipped: (count: number) => string;
  };
  status: { critical: string; high: string; medium: string; low: string; info: string; none: string };
}

export const defaultStrings: Strings = {
  locale: "en-GB",
  home: "Advisense home",
  openSearch: "Search",
  yourApps: "Your apps",
  yourAccount: "Your account",
  homeApp: "Home",
  signOut: "Sign out",
  notRead: "This could not be loaded",
  mayBeOld: "This may be old. The latest could not be loaded.",
  tryAgain: "Try again",
  toHome: "To Home",
  deadEnd: {
    noAccess: { title: "This app isn’t open to you", description: "Ask the person who looks after it for access." },
    notFound: { title: "This page doesn’t exist", description: "It may have been moved, or the address is not whole." },
    error: { title: "Something went wrong", description: "What you had saved is still there." },
  },
  age: { now: "now", minutes: (count) => `${count} min`, hours: (count) => `${count} h`, days: (count) => `${count} d` },
  menu: "Menu",
  more: "More",
  mainNavigation: "Main",
  sections: "Sections",
  sidebar: "Sidebar",
  collapseSidebar: "Collapse sidebar",
  expandSidebar: "Expand sidebar",
  skipToContent: "Skip to content",
  breadcrumb: "Breadcrumb",
  pagination: "Pagination",
  previousPage: "Previous page",
  nextPage: "Next page",
  pageOf: (page, count) => `${page} of ${count}`,
  close: "Close",
  cancel: "Cancel",
  dismiss: "Dismiss",
  back: "Back",
  optional: "(optional)",
  decrease: "Decrease",
  increase: "Increase",
  characterOf: (index, length) => `Character ${index} of ${length}`,
  clear: "Clear",
  openList: "Open list",
  remove: (label) => `Remove ${label}`,
  moveTo: "Move to",
  movedTo: (title, column) => `${title}: moved to ${column}`,
  noResults: "No results.",
  noData: "No data.",
  search: "Search…",
  commandPalette: "Command palette",
  askAgent: "Ask an agent",
  toMove: "to move",
  toRun: "to run",
  toClose: "to close",
  working: "Working",
  loading: "Loading",
  writing: "Writing",
  written: "The answer is complete",
  copy: "Copy",
  copied: "Copied",
  copyFailed: "Could not copy",
  copyNamed: (title) => `Copy: ${title}`,
  ownWords: "In my own words",
  answer: "Answer",
  suggested: "Suggested",
  somethingElse: "Something else…",
  yourAnswer: "Your answer…",
  sendChoice: "Continue",
  answerTo: (title) => `Answer to: ${title}`,
  questionsWait: (count) => (count === 1 ? "Go to the question" : `${count} questions wait`),
  clearToAnswer: "Clear your message to choose",
  stop: "Stop",
  toNewest: "To the newest message",
  send: "Send",
  failed: "That did not work. Try again.",
  tableTools: "Table tools",
  selectAllRows: "Select all rows",
  selectRow: "Select row",
  selectedOf: (selected, total) => `${selected} of ${total} selected`,
  total: "Total",
  totalOf: (rows) => (rows === 1 ? "Total of 1 row" : `Total of ${rows} rows`),
  today: "today",
  month: "Month",
  year: "Year",
  previousMonth: "Previous month",
  nextMonth: "Next month",
  selected: "selected",
  datePlaceholder: "YYYY / MM / DD",
  dateRangePlaceholder: "Start – end",
  valueBefore: "Before:",
  valueAfter: "After:",
  lineBefore: "Line before",
  lineAfter: "Line after",
  change: "Change",
  code: "Code",
  added: "added",
  removed: "removed",
  linesAdded: (count) => (count === 1 ? "1 line added" : `${count} lines added`),
  linesRemoved: (count) => (count === 1 ? "1 line removed" : `${count} lines removed`),
  fileNew: "New",
  fileDeleted: "Deleted",
  fileRenamed: "Renamed",
  fileBinary: "This file is not text, so its changes can’t be shown.",
  fileUnchanged: "No lines changed.",
  fileCutOff: "The text of this change ends too early. Some changed lines are missing here.",
  showAllLines: (count) => `Show all ${count} lines`,
  linkedTo: (from, to, label) => `${from} to ${to}${label ? `: ${label}` : ""}`,
  graphOf: (count) => (count === 1 ? "Graph with 1 box" : `Graph with ${count} boxes`),
  graphComing: "Drawing a graph…",
  sourcesNamed: (numbers, count) => (count === 1 ? `Source ${numbers}` : `Sources ${numbers}`),
  rating: { critical: "Critical", high: "High", medium: "Medium", low: "Low" },
  notInMatrix: (count) => (count === 1 ? "1 more has no row or column here." : `${count} more have no row or column here.`),
  dictation: {
    start: "Dictate", done: "Done", discard: "Discard recording", again: "Try again", listening: "Listening", writing: "Turning speech into text…", added: "Text added",
    blocked: "Microphone blocked.", missing: "No microphone found.", notStarted: "Microphone didn’t start.",
    notWritten: "Not turned into text.", nothingHeard: "No words heard.",
    allow: "Allow it in the browser.", kept: "The recording is kept.",
  },
  fill: {
    open: "Fill in for me", change: "Change with AI", talk: "Talk to fill in the form", label: "Tell me what you know", more: "What to change?", reply: "Your answer", count: (count) => (count === 1 ? "1 field filled in" : `${count} fields filled in`), start: "Fill in the form", working: "Filling in the form…",
    undo: "Undo", undone: "Undone.", mark: "Filled in for you",
    filled: (count) => (count === 1 ? "1 field filled in. Check it before you save." : `${count} fields filled in. Check them before you save.`),
    nothing: "Nothing in it matched a field.", leftOut: (labels) => `Not filled in: ${labels.join(", ")}.`, failed: "That did not work. Your text is still here: try again.",
  },
  tagline: "Risk, Resilience & Compliance",
  state: { suggested: "Suggested", waiting: "Waiting", asking: "Needs an answer", running: "In progress", done: "Done", flagged: "Done, to check", skipped: "Skipped", failed: "Failed", stopped: "Stopped" },
  plan: {
    suggested: (count) => (count === 1 ? "1 step suggested" : `${count} steps suggested`), steps: (count) => (count === 1 ? "1 step" : `${count} steps`), at: (step, count) => `Step ${step} of ${count}`,
    failedAt: (step, count) => `Failed at step ${step} of ${count}`, stoppedAt: (step, count) => `Stopped at step ${step} of ${count}`,
    flagged: (count) => `${count} to check`, skipped: (count) => `${count} skipped`,
  },
  status: { critical: "Critical risk", high: "High risk", medium: "Medium risk", low: "Low risk", info: "In progress", none: "Not assessed" },
};

/** What an app gives of the strings: any of them, and any part of a group (`status`, `dictation`). */
export type GivenStrings = { [Key in keyof Strings]?: Strings[Key] extends string | ((...args: never[]) => string) ? Strings[Key] : Partial<Strings[Key]> };

/** The strings with an app's own in place of some. In a group, the words that are not given stay as they were. */
function withStrings(all: Strings, given: GivenStrings): Strings {
  const groups = Object.entries(all).filter(([, value]) => typeof value === "object");
  return { ...all, ...given, ...Object.fromEntries(groups.map(([key, value]) => [key, { ...value, ...(given[key as keyof Strings] as object | undefined) }])) } as Strings;
}

interface Settings { link: LinkComponent; strings: Strings; onFill?: FillHandler; createRecorder?: () => Recorder | undefined }
const SettingsContext = React.createContext<Settings>({ link: "a", strings: defaultStrings });

export interface AdvisenseProviderProps {
  /**
   * The app router's link, so navigation does not reload the page. Next.js: `link={NextLink}`. React Router:
   * `link={({ href, ...rest }) => <RouterLink to={href} {...rest} />}`. Default: a plain `<a>`.
   */
  link?: LinkComponent;
  /** Translations or other wording: any of the words in `Strings`, and any part of a group in it (`status`, `rating`, `state`, `dictation`, `fill`). The rest stay English. */
  strings?: GivenStrings;
  /** The app's AI, connected once: every Form then has a pill floating over it to write or talk to it, and is filled in from it. See the guide of Form. Keep it outside the component, or in `useCallback`. */
  onFill?: FillHandler;
  /** Makes a recorder (what a Dictation takes), so that one can talk to the forms too. Called once for each form. Return undefined where the browser can't record. */
  createRecorder?: () => Recorder | undefined;
  children: React.ReactNode;
}

/** Put once around the app. Nested providers inherit what they don't set. */
export function AdvisenseProvider({ link, strings, onFill, createRecorder, children }: AdvisenseProviderProps) {
  const parent = React.useContext(SettingsContext);
  useScrollbars();
  const value = React.useMemo<Settings>(() => ({
    link: link ?? parent.link,
    strings: strings ? withStrings(parent.strings, strings) : parent.strings,
    onFill: onFill ?? parent.onFill,
    createRecorder: createRecorder ?? parent.createRecorder,
  }), [parent, link, strings, onFill, createRecorder]);
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

/** Internal: the words to use. */
export const useStrings = () => React.useContext(SettingsContext).strings;
/** Internal: what forms are filled in with. */
export const useFillSettings = () => React.useContext(SettingsContext);
/** Internal: the link component to render. */
export const useLink = () => React.useContext(SettingsContext).link;

export type PressableProps = Omit<React.AnchorHTMLAttributes<HTMLAnchorElement> & React.ButtonHTMLAttributes<HTMLButtonElement>, "onClick"> & {
  onClick?: (event: React.MouseEvent<HTMLElement>) => void;
};

/**
 * Internal: the one place that decides between a link and a button. With `href` it is the app's link component;
 * without, a button. Every component that can be either renders this, so none of them repeats the choice.
 */
export const Pressable = React.forwardRef<HTMLElement, PressableProps>(function Pressable({ href, type, disabled, ...rest }, ref) {
  const LinkPart = useLink();
  if (href !== undefined) return <LinkPart ref={ref as React.Ref<HTMLAnchorElement>} href={href} {...rest} />;
  return <button ref={ref as React.Ref<HTMLButtonElement>} type={type ?? "button"} disabled={disabled} {...rest} />;
});

/**
 * Internal: for a Base UI part that draws its own link (a menu link item): the element to pass as its `render`, so
 * the part's link goes through the app's router too. Undefined when the app set no link component.
 */
export function useLinkRender(href: string | undefined): React.ReactElement | undefined {
  const LinkPart = useLink();
  return LinkPart === "a" || href === undefined ? undefined : <LinkPart href={href} />;
}

/** Internal: a plain link through the app's router. */
export const Anchor = React.forwardRef<HTMLAnchorElement, React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }>(function Anchor(props, ref) {
  const LinkPart = useLink();
  return <LinkPart ref={ref} {...props} />;
});
