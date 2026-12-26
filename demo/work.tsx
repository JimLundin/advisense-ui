/**
 * Demo: work that agents do and a person gives, reviews and approves. Used by every demo app where agents work, so that the
 * way there is the same in all of them: give a task, agree on the plan, follow it, read what came out, decide.
 * The agents are pretend ones: they go through their steps by the clock and always come to the same result.
 */
import * as React from "react";
import {
  Activity, Button, CopyButton, Dictation, Facts, List, ListItem, Markdown, Message, MessageBar, Page, Plan, Question, Section, SplitView, Status, Empty, toast,
  WorkStatus, type FactsProps, type QuestionOption, type StatusLevel, type WorkState as State,
} from "@advisense/ui";
import { Kept, hear, onlySaid, thanks } from "./feedback";
import { pretendRecorder } from "./recorder";

/** Where a piece of work is. "asking" waits for the person, and so do "planned" and "failed". */
export type Stage = "reading" | "planned" | "running" | "asking" | "done" | "stopped" | "failed";

export interface Step { title: string; now: string; about?: string; result: string; details?: React.ReactNode; /** How it ends, when it is not simply done. */ ends?: "flagged" | "skipped"; /** What goes wrong the first time. */ fails?: string }
/** What the person said about the work, and what came back. `when`: before there was a result, or after the decision. */
export interface Said {
  text: string; jobs: string[]; over: string; reply: string; when?: "before" | "after";
}
export interface Work {
  id: string;
  title: string;
  /** What it is for: a client, a risk. With its address and its id in the app. */
  about?: { label: string; href: string; id: string };
  agent: string;
  stage: Stage;
  /** What the person asked for, and when. */
  task: string;
  given: string;
  /** Who gave it, when it was not the person: a schedule. */
  from?: string;
  /** What the person is asked to do, in a few words, and how much it presses. */
  needs?: string;
  level?: StatusLevel;
  plan?: FactsProps["items"];
  steps: Step[];
  at: number;
  since: number;
  /** The steps in one line, once they are over. */
  over: string;
  seconds: number;
  result: React.ReactNode;
  question: { title: string; description?: string; options: QuestionOption[]; /** What happened, for each option. */ answers: Record<string, string>; no?: string; /** Words are an answer, not a remark about it. */ words?: boolean; /** Nothing has left the house, so it can be taken back. */ undo?: boolean; children?: React.ReactNode };
  answer?: string;
  declined?: boolean;
  talk: Said[];
}

export const waits = (w: Work) => w.stage === "asking" || w.stage === "planned" || w.stage === "failed";
export const works = (w: Work) => w.stage === "running" || w.stage === "reading";

export function WorkState({ work }: { work: Work }) {
  /* One that is late or urgent has the colour of how serious that is. */
  if (work.stage === "failed") return <WorkStatus state="failed" />;
  if (waits(work) && work.level) return <Status level={work.level}>{work.needs ?? "Review"}</Status>;
  if (waits(work)) return <WorkStatus state="asking">{work.stage === "planned" ? "Agree on the plan" : work.needs ?? "Review"}</WorkStatus>;
  if (works(work)) return <WorkStatus state="running" />;
  return <WorkStatus state={work.stage === "done" && !work.declined ? "done" : "stopped"}>{work.declined ? "Not done" : undefined}</WorkStatus>;
}

/* ---------- The work of an app, and what the pretend agents do with it ---------- */

type Change = Partial<Work> | ((work: Work) => Partial<Work>);
interface Desk {
  all: Work[];
  change: (id: string, change: Change) => void;
  /** Gives a task and goes to it. */
  give: (task: string, about?: Work["about"]) => void;
  /** The name of the app. */
  app: string;
}
const DeskContext = React.createContext<Desk | null>(null);
export const useDesk = () => React.useContext(DeskContext)!;

interface WorkProviderProps {
  app: string;
  start: Work[];
  /** How the app's agent understands a task: everything but what the person gave. */
  understand: (task: string, about?: Work["about"]) => Omit<Work, "id" | "task" | "given" | "stage" | "at" | "since" | "talk">;
  children: React.ReactNode;
}

/** Someone who looks at a piece of work sees by themselves that it is ready. */
const looksAt = (id: string) => window.location.hash === `#/work/${id}`;

export function WorkProvider({ app, start, understand, children }: WorkProviderProps) {
  const [all, setAll] = React.useState(start);
  const change = React.useCallback((id: string, next: Change) => setAll((now) => now.map((w) => (w.id === id ? { ...w, ...(typeof next === "function" ? next(w) : next) } : w))), []);
  const give = (task: string, about?: Work["about"]) => {
    const id = `W-${Math.max(...all.map((w) => Number(w.id.slice(2)))) + 1}`;
    setAll((now) => [{ ...understand(task, about), id, task, given: "Now", stage: "reading", at: 0, since: Date.now(), talk: [] }, ...now]);
    window.location.hash = `/work/${id}`;
  };
  /* Each piece of work that is going on takes its next step when its time has come. */
  const going = all.filter(works).map((w) => `${w.id}:${w.stage}:${w.at}`).join();
  React.useEffect(() => {
    const timers = all.filter(works).map((w) => setTimeout(() => {
      if (w.stage === "reading") { change(w.id, { stage: "planned" }); return; }
      if (w.steps[w.at].fails) { change(w.id, { stage: "failed" }); return; }
      const ready = w.at + 1 >= w.steps.length;
      change(w.id, { at: w.at + 1, ...(ready && { stage: "asking", seconds: Math.round((Date.now() - w.since) / 1000) }) });
      if (ready && !looksAt(w.id)) toast.add({ title: `${w.title} is ready for you`, type: "info", actionProps: { children: "Review", onClick: () => { window.location.hash = `/work/${w.id}`; } } });
    }, w.stage === "reading" ? 2200 : 6000));
    return () => timers.forEach(clearTimeout);
    // Only what is going on starts the clocks again, not every change to the rest.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [going, change]);
  return <DeskContext.Provider value={{ app, all, change, give }}>{children}</DeskContext.Provider>;
}

/* ---------- Lists of work ---------- */

export function WorkRows({ label, items, selected }: { label: string; items: Work[]; selected?: string }) {
  return (
    <List label={label}>
      {items.map((w) => (
        <ListItem key={w.id} title={w.title} description={works(w) && w.stage === "running" ? `${w.agent} · ${w.steps[w.at].now}` : [w.agent, w.about?.label].filter(Boolean).join(" · ")}
          meta={w.given} trailing={<WorkState work={w} />} href={`#/work/${w.id}`} selected={w.id === selected} />
      ))}
    </List>
  );
}

/** The list of all work, with the open one beside it. */
export function WorkView({ selected }: { selected?: string }) {
  const { all } = useDesk();
  const item = all.find((w) => w.id === selected);
  const groups = [["For you", all.filter(waits)], ["Working", all.filter(works)], ["Finished", all.filter((w) => !waits(w) && !works(w))]] as const;
  return (
    <SplitView listLabel="Work" onBack={() => { window.location.hash = "/work"; }} backLabel="All work"
      list={<Page title="Work" titleAs={item ? "h2" : "h1"}>{groups.map(([title, items]) => items.length > 0 && <Section key={title} title={title} surface="none"><WorkRows label={title} items={items} selected={selected} /></Section>)}</Page>}
      detail={item && <WorkPage key={item.id} work={item} />}
      placeholder={<Empty icon="rate_review" title="Select a piece of work" description="What was asked, what was done and what you decide open here." />} />
  );
}

/* ---------- One piece of work: the task, what was done, what came out, the decision ---------- */

const words = pretendRecorder("Please say in one line why this matters to the client.");

/** The plan of a piece of work. It is the same Plan before the person agrees, while the agent works and when it is over. */
function WorkPlan({ work }: { work: Work }) {
  const { change } = useDesk();
  const { stage, steps, at } = work;
  const here: Record<Stage, State> = { reading: "suggested", planned: "suggested", running: "running", asking: "done", done: "done", stopped: "stopped", failed: "failed" };
  const stateOf = (i: number): State => (stage === "planned" ? "suggested" : i < at ? steps[i].ends ?? "done" : i > at ? "waiting" : here[stage]);
  const goOn = () => change(work.id, (w) => ({ stage: "running", since: Date.now(), steps: w.steps.map((s, i) => (i === w.at ? { ...s, fails: undefined } : s)) }));
  return (
    <Plan label={stage === "asking" || stage === "done" ? work.over : "Plan"} since={new Date(work.since)} seconds={stage === "asking" || stage === "done" ? work.seconds : undefined}
      steps={steps.map((s, i) => { const state = stateOf(i); return { title: s.title, state, description: i < at ? s.result : state === "running" ? s.about ?? s.now : state === "failed" ? s.fails : undefined, details: i < at && s.details }; })}
      actions={(stage === "stopped" || stage === "failed") && <Button size="sm" variant="secondary" onClick={goOn}>{stage === "failed" ? "Try again" : "Go on"}</Button>} />
  );
}

/** What the agent does with a remark: a step or two, then its answer word by word. */
function Reply({ said, agent, onEnd }: { said: Said; agent: string; onEnd: () => void }) {
  const [at, setAt] = React.useState(0);
  const parts = said.reply.split(/(?<= )/);
  const pause = 22;
  const written = Math.max(0, at - said.jobs.length * pause), over = written >= parts.length;
  const step = Math.min(said.jobs.length - 1, Math.floor(at / pause));
  React.useEffect(() => {
    if (over) { onEnd(); return; }
    const timer = setTimeout(() => setAt(at + 1), 60);
    return () => clearTimeout(timer);
  }, [at, over, onEnd]);
  return (
    <Message title={agent} meta={over ? "Now" : undefined} actions={over && <CopyButton value={said.reply} label="Copy the answer" />}>
      <Activity state={written ? "done" : "running"} label={written ? said.over : said.jobs[step]} />
      {written > 0 && <Markdown text={parts.slice(0, written).join("")} busy={!over} titleAs="h2" />}
    </Message>
  );
}

export function WorkPage({ work }: { work: Work }) {
  const { app, all, change, give } = useDesk();
  const { id, stage, question } = work;
  /* The replies that were written before this page was opened are not written again. */
  const [replied, setReplied] = React.useState(work.talk.length);
  const answering = replied < work.talk.length;
  const replyEnd = React.useCallback(() => setReplied((n) => n + 1), []);
  const over = stage === "done" || stage === "stopped";
  const next = all.filter((w) => waits(w) && w.id !== id);

  const say = (text: string) => {
    hear(text, work.agent);
    /* No is an answer that one can learn from, so what is written after it is the reason. */
    const why = over && work.declined && !work.talk.some((t) => t.when === "after"), listens = why || onlySaid(text);
    if (over && !listens) { give(text, work.about); return; }
    const planned = stage === "planned", running = works(work);
    change(id, (w) => ({
      ...(planned && !listens && { plan: [...(w.plan ?? []), { label: "You added", value: text }] }),
      talk: [...w.talk, {
        text, when: over ? "after" as const : planned || running ? "before" as const : undefined,
        ...(listens ? { jobs: ["Reading your message"], over: "Read your message", reply: why ? "Thank you. I keep that in mind for the next one." : thanks(app) }
          : planned ? { jobs: ["Changing the plan"], over: "Changed the plan", reply: "It is in the plan now. I start when you agree." }
            : running ? { jobs: ["Reading your message"], over: "Read your message", reply: "I take that with me from this step on. What is done already is checked against it at the end." }
              : { jobs: ["Reading your message", "Changing the draft"], over: "Changed the draft", reply: "I have changed it as you said, checked the rest against it, and keep it in mind for the next one. **Nothing has been sent or saved.** It still waits for you." }),
      }],
    }));
  };
  const decide = (value: string, own?: string) => {
    if (own) hear(own, work.agent);
    const no = value === question.no;
    const before = { stage: work.stage, answer: work.answer, declined: work.declined };
    change(id, { stage: "done", answer: own ? `You said: ${own}` : question.answers[value], declined: no });
    if (question.undo && !no) toast.add({ title: question.answers[value], type: "success", actionProps: { children: "Undo", onClick: () => change(id, before) } });
  };

  const agreed = work.plan && (stage === "planned" || (!work.from && work.given === "Now"));
  const plan = stage !== "reading" && (
    <Message title={work.agent}>
      {agreed && <><Markdown text="This is how I understand it:" /><Facts items={work.plan!} /></>}
      <WorkPlan work={work} />
    </Message>
  );
  const talk = work.talk.slice(0, replied + 1).map((said, i) => ({ when: said.when, part: (
    <React.Fragment key={i}>
      <Message own title="Anna Lindqvist" meta="Now">{said.text}</Message>
      {i < replied ? <Message title={work.agent} meta="Now"><Activity state="done" label={said.over} /><Markdown text={said.reply} titleAs="h2" /></Message>
        : <Reply said={said} agent={work.agent} onEnd={replyEnd} />}
    </React.Fragment>
  ) }));
  return (
    <Page eyebrow={[id, work.about?.label].filter(Boolean).join(" · ")} title={work.title} actions={<WorkState work={work} />}>
      <Kept app={app} />
      <Message own={!work.from} title={work.from ?? "Anna Lindqvist"} meta={[work.from, work.given].filter(Boolean).join(" · ")}>{work.task}</Message>
      {stage === "reading" && <Message title={work.agent}><Activity label="Reading your task" description={work.about ? `Looking up ${work.about.label}` : "Looking up what it is about"} /></Message>}
      {plan}
      {/* In the order it was said: what came before the result stands before it. */}
      {talk.filter((t) => t.when === "before").map((t) => t.part)}
      {(stage === "asking" || stage === "done") && <Message title={work.agent}>{work.result}</Message>}
      {talk.filter((t) => t.when === undefined).map((t) => t.part)}
      {/* The question is always the last thing said. While the agent changes something there is nothing to decide yet. */}
      {stage === "planned" && !answering && <Question title="Start with this plan?" description="You can say what to change, before or while it works." options={[{ value: "start", label: "Start" }]} hideOwnWords onAnswer={() => change(id, { stage: "running", since: Date.now() })} />}
      {((stage === "asking" && !answering) || (stage === "done" && work.answer)) && (
        <Question title={question.title} description={question.description} options={question.options} hideOwnWords={!question.words} answer={work.answer} declined={work.declined}
          onAnswer={({ values: [value], text }) => decide(value, text)}>{question.children}</Question>
      )}
      {talk.filter((t) => t.when === "after").map((t) => t.part)}
      {over && next.length > 0 && <Section title="Next for you" surface="none"><WorkRows label="Next for you" items={next.slice(0, 1)} /></Section>}
      <MessageBar opensAtTop={!!work.answer || stage === "asking"} label={over ? (work.declined && !talk.some((t) => t.when === "after") ? "Why not? It helps the next time" : "What do you need done next?") : works(work) ? "Say what else matters" : "Ask, or say what to change"} onSend={say}
        onStop={stage === "running" ? () => change(id, { stage: "stopped" }) : undefined} actionsAfter={<Dictation {...words} />} />
    </Page>
  );
}

/* ---------- Say anything ---------- */

interface TellProps { label: string; about?: Work["about"]; value?: string; onValueChange?: (value: string) => void }
/** The box at the foot of a page that is not a piece of work. A task goes to its own page. A remark is answered here, so that one stays where one was. */
export function Tell({ label, about, ...text }: TellProps) {
  const { app, give } = useDesk();
  const [here, setHere] = React.useState<string[]>([]);
  return (
    <>
      {here.map((said, i) => (
        <React.Fragment key={i}><Message own title="Anna Lindqvist" meta="Now">{said}</Message><Message title="Agent" meta="Now">{thanks(app)}</Message></React.Fragment>
      ))}
      <MessageBar opensAtTop label={label} {...text} onSend={(said) => { hear(said); if (onlySaid(said)) setHere([...here, said]); else give(said, about); }} actionsAfter={<Dictation {...pretendTask} />} />
    </>
  );
}

/** From the search, which closes once something is said: a task goes to its page, and a remark is answered in a short message. */
export function useAsk() {
  const { app, give } = useDesk();
  return (said: string) => { hear(said); if (onlySaid(said)) toast.add({ title: "Thank you, that helps", description: `The people who build ${app} see what you wrote.`, type: "success" }); else give(said); };
}

/* ---------- Give a task ---------- */

/** A page for one thing: saying what is needed. `again` holds tasks that come back; a press puts one in the box, to change before it is sent. */
export function Give({ about, again }: { about?: Work["about"]; again: { title: string; task: string }[] }) {
  const [text, setText] = React.useState("");
  const { app } = useDesk();
  return (
    <Page eyebrow={about?.label} title="What do you need done?" description="Say it as you would to a colleague. An agent makes a plan, and starts when you agree. If something isn’t right, say that too.">
      <Kept app={app} />
      <Section title="Asked for before">
        <List label="Asked for before">{again.map((a) => <ListItem key={a.title} icon="history" title={a.title} description={a.task} whole onClick={() => setText(a.task)} />)}</List>
      </Section>
      <Tell label={about ? `Say what you need for ${about.label}` : "Ask, or say anything"} about={about} value={text} onValueChange={setText} />
    </Page>
  );
}
const pretendTask = pretendRecorder("Write a status note on the outsourcing register for Skagen Pension, and tell me what is missing.");
