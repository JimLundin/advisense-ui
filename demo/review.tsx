/**
 * Demo: "Tasks", an internal tool built only from @advisense/ui: a review page for work across repositories, with the
 * evidence and the code changes in it. The same screen works in both styles; the page picks one on <html>.
 */
import * as React from "react";
import { createRoot } from "react-dom/client";
import {
  AppShell, SplitView, List, ListItem, Page, Section, Grid, Stat, Stack, Text, Alert, Status, DropdownMenuItem, FileDiff, Checkbox,
  Activity, Dictation, Empty, Toaster, toast, Tabs, Question, Facts, Message, MessageBar, TabsList, TabsTrigger, TabsContent, type StatusLevel,
} from "@advisense/ui";
import { Feedback, Kept, hear, onlySaid, saidBefore, thanks } from "./feedback";
import { HOME, ourApps } from "./apps";
import { labButton } from "./lab-button";
import { pretendRecorder } from "./recorder";

const sayWhat = pretendRecorder("Make the task list load faster when there are more than a thousand tasks.");
const sayWhy = pretendRecorder("Please add a test for two imports that start in the same second.");

interface Work { id: string; title: string; repos: string; wait: string; group: "you" | "working"; level: StatusLevel; state: string }
const start: Work[] = [
  { id: "T-214", title: "Stop the nightly import from running twice", repos: "imports, task-app", wait: "2 h", group: "you", level: "medium", state: "One open point" },
  { id: "T-209", title: "Show who approved a change", repos: "task-app", wait: "5 h", group: "you", level: "low", state: "Ready" },
  { id: "T-201", title: "Remove the old export job", repos: "imports", wait: "1 d", group: "you", level: "high", state: "A check failed" },
  { id: "T-217", title: "Faster search in the task list", repos: "task-app", wait: "now", group: "working", level: "info", state: "In progress" },
];

const files = [
  { path: "imports/src/schedule/nightly.ts", diff: `@@ -1,21 +1,26 @@
 import { Clock } from "../clock";
-import { startImport } from "./start";
+import { startImport, type ImportRun } from "./start";
+import { withLock } from "./lock";
 
 const HOUR = 60 * 60 * 1000;
 
 export async function nightly(clock: Clock) {
   const last = await lastRun("nightly");
-  if (last && clock.now() - last.startedAt < 12 * HOUR) {
+  if (last && clock.now() - last.startedAt < 20 * HOUR) {
     return { skipped: true, reason: "already ran" };
   }
-  const run = await startImport("nightly");
-  await saveRun(run);
-  return { skipped: false, run };
+
+  // Two workers can wake at the same minute. Only the one that holds the lock starts the import.
+  return withLock("nightly-import", async (): Promise<ImportRun> => {
+    const run = await startImport("nightly");
+    await saveRun(run);
+    return { skipped: false, run };
+  });
 }
 
 export async function lastRun(name: string) {
   return runs.findLatest({ name });
 }
@@ -41,7 +47,7 @@ export async function saveRun(run: Run)
   await runs.insert({
     name: run.name,
     startedAt: run.startedAt,
-    status: "started",
+    status: run.status,
     source: run.source,
   });
 }` },
  { path: "imports/src/schedule/lock.ts", diff: `@@ -0,0 +1,12 @@
+import { locks } from "../store";
+
+/** Runs \`work\` if nobody else holds the lock, and lets go of it afterwards, also when the work fails. */
+export async function withLock<T>(name: string, work: () => Promise<T>) {
+  const lock = await locks.take(name, { expiresInMinutes: 30 });
+  if (!lock) return { skipped: true, reason: "another worker has the lock" };
+  try {
+    return await work();
+  } finally {
+    await locks.release(lock);
+  }
+}` },
  { path: "imports/config/retry.yaml", diff: `@@ -1,6 +0,0 @@
-nightly:
-  retries: 2
-  wait: 10m
-weekly:
-  retries: 1
-  wait: 1h` },
];

function useRoute() {
  const read = () => window.location.hash.replace(/^#\/?/, "");
  const [route, setRoute] = React.useState(read);
  React.useEffect(() => { const on = () => setRoute(read()); window.addEventListener("hashchange", on); return () => window.removeEventListener("hashchange", on); }, []);
  return route;
}

function Review({ item, tab }: { item: Work; tab: string }) {
  const [seen, setSeen] = React.useState<string[]>([]);
  const [said, setSaid] = React.useState<string[]>([]);
  const [answer, setAnswer] = React.useState<string>();
  return (
    <Page eyebrow={`${item.id} · ${item.repos}`} title={item.title} description="Two workers could start the same import within a minute of each other. Now only one of them can."
      actions={<Status level={item.level} pill>{item.state}</Status>}>
      <Kept app="Tasks" />
      <Tabs value={tab} onValueChange={(next) => { window.location.hash = next === "changes" ? `/${item.id}/changes` : `/${item.id}`; }}>
        <TabsList aria-label="Review"><TabsTrigger value="evidence">Evidence</TabsTrigger><TabsTrigger value="changes">Code changes ({files.length})</TabsTrigger></TabsList>
        <TabsContent value="evidence">
          <Alert tone="warning" title="One thing to know before you approve">The retry settings are gone. If the store is down at 02:00, the import waits until the next night.</Alert>
          <Grid tile="sm">
            <Stat label="Double starts before" value="6 of 30" description="Nights in November" />
            <Stat label="Double starts after" value="0 of 30" description="The same nights, replayed" accent />
            <Stat label="Tests" value="148" delta="+4 new" />
          </Grid>
          <Section title="Parts of this work" description="Both are merged together when you approve.">
            <List label="Parts of this work">
              <ListItem icon="check_circle" title="imports" description="A lock around the nightly import" meta="#412" trailing={<Status level="low">Checks passed</Status>} />
              <ListItem icon="schedule" title="task-app" description="Shows a skipped run and why" meta="#88" trailing={<Status level="info">Checks running</Status>} />
            </List>
          </Section>
        </TabsContent>
        <TabsContent value="changes">
          <Stack gap="sm">
            <Text>{seen.length} of {files.length} files reviewed.</Text>
            {files.map((f) => (
              <FileDiff titleAs="h2" key={f.path} name={f.path} diff={f.diff} defaultOpen={!f.path.endsWith(".yaml")}
                actions={<Checkbox label="Reviewed" checked={seen.includes(f.path)} onCheckedChange={(on) => setSeen((all) => (on ? [...all, f.path] : all.filter((p) => p !== f.path)))} />} />
            ))}
          </Stack>
        </TabsContent>
      </Tabs>
      {said.map((text, i) => (
        <React.Fragment key={i}>
          <Message own title="Anna Lindqvist" meta="Now">{text}</Message>
          <Message title="Agent" meta="Now">{onlySaid(text) ? thanks("Tasks") : "I am changing it, and run the checks again. You find what changed here when it is ready."}</Message>
        </React.Fragment>
      ))}
      <Question title="Approve and merge both parts?" options={[{ value: "approve", label: "Approve" }]} hideOwnWords answer={answer} onAnswer={() => setAnswer("Approved by Anna Lindqvist")} />
      <MessageBar opensAtTop label="Ask, or say what to change" actionsAfter={<Dictation {...sayWhy} />} onSend={(text) => { hear(text); setSaid([...said, text]); }} />
    </Page>
  );
}

/**
 * One question that fills a page. It is asked at the end, where it is one box with the place to write: approve, or say something else.
 */
function Decision({ item }: { item: Work }) {
  const [said, setSaid] = React.useState<string[]>([]);
  const [answer, setAnswer] = React.useState<string>();
  const fresh = answer !== undefined;
  return (
    <Page eyebrow={`${item.id} · ${item.repos}`} title={item.title} description="Approve it. The history of a task now says who approved each change, and when. Nothing else is different.">
      <Kept app="Tasks" />
      <Facts items={[{ label: "Asked for by", value: "Three people, while they reviewed: “I can’t see on this page who said yes”" }, { label: "Does it work?", value: "All 152 tests pass, 3 of them are new" }, { label: "Who sees it", value: "Everyone who can open the task" }, { label: "Not checked", value: "Tasks that were approved before November" }]} />
      <FileDiff titleAs="h2" name="task-app/src/history.ts" diff={`@@ -4,3 +4,3 @@
 export function line(change: Change) {
-  return change.title;
+  return \`\${change.title}, approved by \${change.approvedBy}\`;
 }`} />
      {said.map((text, i) => (
        <React.Fragment key={i}>
          <Message own title="Anna Lindqvist" meta="Now">{text}</Message>
          <Message title="Agent" meta="Now">{onlySaid(text) ? thanks("Tasks") : "For those the history says “Approved” without a name. I can look the names up, which takes about an hour. The change waits for you as before."}</Message>
        </React.Fragment>
      ))}
      {/* What is written is about the change and not a yes, so it goes as a message, and the question stays. */}
      <Question title="Approve this change?" description="It goes live tonight." options={[{ value: "approve", label: "Approve" }]} hideOwnWords answer={answer} onAnswer={() => setAnswer("Approved by Anna Lindqvist")} />
      <MessageBar opensAtTop label={fresh ? "What do you need done?" : "Ask, or say what to change"} actionsAfter={<Dictation {...sayWhy} />}
        onSend={(text) => { hear(text); if (fresh) toast.add({ title: "An agent is on it", description: text, type: "success" }); else setSaid([...said, text]); }} />
    </Page>
  );
}

/** Work that is going on: what is being done now, and a place to say what else matters. */
function Working({ item }: { item: Work }) {
  const [said, setSaid] = React.useState<string[]>([]);
  return (
    <Page eyebrow={item.id} title={item.title} actions={<Status level={item.level} busy pill>{item.state}</Status>}>
      <Kept app="Tasks" />
      <Activity label="Finding where this is decided in the code" description="task-app/src/list" />
      {said.map((text, i) => <Message key={i} own title="Anna Lindqvist" meta="Now">{text}</Message>)}
      <MessageBar opensAtTop label="Say what else matters" onSend={(text) => { hear(text); setSaid([...said, text]); }} actionsAfter={<Dictation {...sayWhy} />} />
    </Page>
  );
}

/** Where work begins: one says what is needed, and an agent takes it. */
function Give({ onGive }: { onGive: (text: string) => void }) {
  const [said, setSaid] = React.useState<string[]>([]);
  return (
    <Page title="What do you need done?" description="Say what should be different afterwards. An agent finds the repositories, makes the change and brings it to you for review. If something in this app isn’t right, say that too.">
      <Kept app="Tasks" />
      {said.map((text, i) => <React.Fragment key={i}><Message own title="Anna Lindqvist" meta="Now">{text}</Message><Message title="Agent" meta="Now">{thanks("Tasks")}</Message></React.Fragment>)}
      <MessageBar opensAtTop label="Ask, or say anything" onSend={(text) => { hear(text); if (onlySaid(text)) setSaid([...said, text]); else onGive(text); }} actionsAfter={<Dictation {...sayWhat} />} />
    </Page>
  );
}

saidBefore([
  { id: 2, text: "I can’t see on this page who said yes", page: "Stop nightly imports from starting twice", when: "12 / 18", outcome: { label: "Ready for you: T-209", level: "low" } },
  { id: 1, text: "Tell me first what I should look at", page: "Move the reports to the new store", when: "12 / 14", outcome: { label: "In use", level: "low" } },
]);

function App() {
  const [id, tab = "evidence"] = useRoute().split("/");
  const [work, setWork] = React.useState(start);
  const give = (title: string) => {
    setWork([...work, { id: `T-${work.length + 214}`, title, repos: "Looking for the repositories", wait: "now", group: "working", level: "info", state: "In progress" }]);
    toast.add({ title: "An agent is on it", description: "It comes back to you for review.", type: "success" });
    window.location.hash = "/";
  };
  const item = work.find((w) => w.id === id);
  const rows = (group: Work["group"]) => work.filter((w) => w.group === group).map((w) => (
    <ListItem key={w.id} title={w.title} description={w.repos} meta={w.wait} trailing={<Status level={w.level} busy={w.group === "working"}>{w.state}</Status>} href={`#/${w.id}`} selected={w.id === id} />
  ));
  return (
    <AppShell title="Tasks" view={item?.title ?? "Review"} homeHref={HOME} primaryAction={id ? undefined : { label: "Give a task", icon: "auto_awesome", href: "#/give" }} actions={labButton} apps={ourApps("Tasks")}
      search={{ placeholder: "Find something, or say what you need done…", onAsk: give, groups: [{ label: "Work", items: work.map((w) => ({ value: w.id, label: w.title, icon: "rate_review", onClick: () => { window.location.hash = `/${w.id}`; } })) }] }}
      account={{ name: "Anna Lindqvist", onSignOut: () => { window.location.href = "app.html#/signin"; }, menu: <DropdownMenuItem icon="chat" onClick={() => { window.location.hash = "/feedback"; }}>Your feedback</DropdownMenuItem> }}
      navigation={[{ items: [
        { label: "Review", href: "#/T-214", icon: "rate_review", current: true, count: 3 }, { label: "Board", href: "#/", icon: "view_kanban" },
        { label: "Agents", href: "#/", icon: "smart_toy" }, { label: "History", href: "#/", icon: "history" },
      ] }]}>
      <SplitView listLabel="Work" onBack={() => { window.location.hash = "/"; }} backLabel="All work"
        list={<><Page title="Review" description="3 wait for you" /><List label="Waiting for you">{rows("you")}{rows("working")}</List></>}
        detail={id === "feedback" ? <Feedback app="Tasks" /> : id === "give" ? <Give key="give" onGive={give} /> : item?.group === "working" ? <Working key={item.id} item={item} /> : item && (item.id === "T-209" ? <Decision key={item.id} item={item} /> : <Review key={item.id} item={item} tab={tab} />)}
        placeholder={<Empty icon="rate_review" title="Select a piece of work" />} />
      <Toaster />
    </AppShell>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
