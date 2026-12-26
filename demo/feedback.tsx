/**
 * Demo: everything a person writes or says to an agent is kept, and is the app's feedback. Nobody marks it as such, and nothing sorts it when it
 * is said. People are told so once, before they write, and can look at what is kept and remove it. A real app keeps it on its server.
 */
import * as React from "react";
import { Alert, Button, Empty, Link, List, ListItem, Page, Section, Status, type StatusLevel } from "@advisense/ui";

export interface Heard {
  id: number;
  text: string;
  /** The page it was said on. */
  page: string;
  /** The agent that did the work it was said about. */
  to?: string;
  when: string;
  /** What came of it, once something did. */
  outcome?: { label: string; level: StatusLevel };
}

/* ---------- What is kept ---------- */

let kept: { heard: Heard[]; told: boolean } = { heard: [], told: false };
let last = 100;
const readers = new Set<() => void>();
const set = (next: Partial<typeof kept>) => { kept = { ...kept, ...next }; readers.forEach((read) => read()); };
const useKept = () => React.useSyncExternalStore((read) => { readers.add(read); return () => readers.delete(read); }, () => kept);
export const useHeard = () => useKept().heard;

/** What was said before the demo began. */
export const saidBefore = (heard: Heard[]) => set({ heard });

/* A page to give work on is about the one before it, whose title still stands when the address changes. */
let before = "";
const title = () => document.querySelector("main h1")?.textContent ?? "";
window.addEventListener("hashchange", (e) => { if (!e.oldURL.includes("#/give")) before = title(); });

/** Every box to an agent calls this with what was written, whatever the agent then does with it. */
export const hear = (text: string, to?: string) => set({ heard: [{ id: ++last, text, to, page: (window.location.hash.startsWith("#/give") && before) || title(), when: "Now" }, ...kept.heard] });
const forget = (id: number) => set({ heard: kept.heard.filter((h) => h.id !== id) });

/* ---------- What the pretend agents answer ---------- */

/** Stands in for an agent that understands when there is nothing to do but to listen. This one goes by a few words. */
export const onlySaid = (text: string) => /\b(app|page|form|field|screen|button|menu|list|search|font|letters)\b/i.test(text)
  && /\b(hard to|can.?t|cannot|confus\w+|annoy\w+|too|don.?t like|wish|better|love|hate|like|does(n.?t| not)|broken|slow|unclear|nice|great|ugly)\b/i.test(text);
export const thanks = (app: string) => `Thank you, that helps. The people who build ${app} see what you wrote.`;

/* ---------- What a person sees of it ---------- */

/** Says it before the first word is written, on every page with a box to an agent, until the person has read it. */
export function Kept({ app }: { app: string }) {
  if (useKept().told) return null;
  return (
    <Alert title="What you say to the agents is our feedback" onDismiss={() => set({ told: true })}>
      What you write or say to them is kept, and used to make {app} better. You can <Link href="#/feedback">see it and remove it</Link>.
    </Alert>
  );
}

export function FeedbackRows({ label, items }: { label: string; items: Heard[] }) {
  return (
    <List label={label}>
      {items.map((h) => (
        <ListItem key={h.id} title={`“${h.text}”`} description={[h.to, h.page].filter(Boolean).join(" · ")} meta={h.when} trailing={h.outcome && <Status level={h.outcome.level}>{h.outcome.label}</Status>}
          actions={<Button size="sm" variant="ghost" icon="delete" aria-label={`Remove “${h.text}”`} onClick={() => forget(h.id)} />} />
      ))}
    </List>
  );
}

/** Everything that is kept. A page to look back at, and not one to write on. */
export function Feedback({ app }: { app: string }) {
  const heard = useHeard();
  return (
    <Page title="Your feedback" description={`Everything you wrote or said to an agent. It is used to make ${app} and its agents better. What you remove is no longer used.`}>
      {heard.length ? <Section title="What you said, and what came of it"><FeedbackRows label="What you said" items={heard} /></Section>
        : <Empty icon="chat" title="Nothing is kept" description="What you write or say to an agent from now on stands here." />}
    </Page>
  );
}
