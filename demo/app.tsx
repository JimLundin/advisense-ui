/**
 * Demo: "Engagements", a complete working app in the app look. Agents do the work; the person gives it, reviews it and
 * decides (demo/work.tsx). Around that: a register, a board, a record, what each agent may do, settings, a form for
 * doing it by hand, sign-in and what is shown when something is missing. Built only from @advisense/ui.
 */
import * as React from "react";
import { createRoot } from "react-dom/client";
import {
  AdvisenseProvider, AppShell, Page, Section, Columns, Grid, Stack, SplitView, List, ListItem, ActionBar, Button, Stat, Sparkline, Status, Avatar, AvatarGroup, Empty, Text, Tag, Progress, Skeleton, Loaded, Question, Tabs,
  TabsList, TabsTrigger, TabsContent, Form, Field, Input, Textarea, Select, SelectTrigger, SelectContent, SelectItem, DatePicker, Switch, Facts, ToggleGroup, ToggleGroupItem, Meter, DataTable,
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuRadioGroup, DropdownMenuRadioItem, Attachment, CodeBlock, FileDiff,
  Markdown, NodeGraph, Toaster, toast, Board, Timeline, TimelineItem, Steps, FileUpload, type UploadedFile, type BoardItem, type Source, type DataTableColumn, type StatusLevel, type SideNavSection,
} from "@advisense/ui";
import { HOME, ourApps } from "./apps";
import { labButton } from "./lab-button";
import { Feedback, FeedbackRows, Kept, saidBefore, useHeard } from "./feedback";
import { Give, Tell, WorkProvider, useAsk, WorkRows, WorkView, useDesk, waits, works, type Work } from "./work";
import { pretendFill, pretendVoice } from "./filler";

const say = (title: string, description?: string) => () => { toast.add({ title, description, type: "success" }); };
const go = (path: string) => { window.location.hash = `/${path}`; };

interface Engagement { id: string; client: string; title: string; stage: string; lead: string; level: StatusLevel; health: string; due: string; hours: number }
/** Hours reported in each of the last eight weeks. Stands in for what a server would send. */
const weeks = (e: { id: string; hours: number }) => Array.from({ length: 8 }, (_, i) => (e.hours < 100 ? (i < 7 ? 0 : e.hours) : Math.round((e.hours / 12) * (1 + 0.5 * Math.sin(i * 1.3 + Number(e.id.slice(2))) + 0.3 * Math.cos(i * 2.9)))));
const engagements: Engagement[] = [
  { id: "E-318", client: "Nordic Bank", title: "DORA readiness", stage: "In progress", lead: "Anna Lindqvist", level: "medium", health: "At risk", due: "2027 / 01 / 29", hours: 412 },
  { id: "E-321", client: "Fjord Invest", title: "AML model validation", stage: "In progress", lead: "Jonas Nyberg", level: "low", health: "On track", due: "2027 / 02 / 12", hours: 268 },
  { id: "E-305", client: "Baltic Lending", title: "ICAAP support 2027", stage: "In review", lead: "Maja Ek", level: "low", health: "On track", due: "2027 / 01 / 15", hours: 530 },
  { id: "E-326", client: "Skagen Pension", title: "Outsourcing register", stage: "To do", lead: "Erik Hansen", level: "none", health: "Not started", due: "2027 / 03 / 05", hours: 0 },
  { id: "E-311", client: "Nordic Bank", title: "Sanctions screening test", stage: "In review", lead: "Sofia Berg", level: "high", health: "Late", due: "2026 / 12 / 18", hours: 184 },
  { id: "E-298", client: "Vättern Försäkring", title: "Solvency II data quality", stage: "In progress", lead: "Erik Hansen", level: "low", health: "On track", due: "2027 / 02 / 26", hours: 346 },
  { id: "E-330", client: "Fjord Invest", title: "Sustainability reporting", stage: "To do", lead: "Maja Ek", level: "none", health: "Not started", due: "2027 / 04 / 09", hours: 12 },
  { id: "E-289", client: "Öresund Kredit", title: "Interim risk manager", stage: "In progress", lead: "Sofia Berg", level: "medium", health: "At risk", due: "2027 / 01 / 31", hours: 610 },
  { id: "E-284", client: "Baltic Lending", title: "IFRS 9 model review", stage: "Done", lead: "Jonas Nyberg", level: "low", health: "On track", due: "2026 / 12 / 11", hours: 455 },
  { id: "E-333", client: "Skagen Pension", title: "Incident response exercise", stage: "To do", lead: "Anna Lindqvist", level: "none", health: "Not started", due: "2027 / 03 / 19", hours: 0 },
  { id: "E-276", client: "Vättern Försäkring", title: "ORSA process review", stage: "Done", lead: "Anna Lindqvist", level: "low", health: "On track", due: "2026 / 12 / 04", hours: 298 },
  { id: "E-335", client: "Öresund Kredit", title: "Credit policy rewrite", stage: "To do", lead: "Jonas Nyberg", level: "none", health: "Not started", due: "2027 / 04 / 23", hours: 0 },
];
const stages = ["To do", "In progress", "In review", "Done"];

function useRoute() {
  const read = () => window.location.hash.replace(/^#\/?/, "").split("/");
  const [route, setRoute] = React.useState(read);
  React.useEffect(() => { const on = () => { setRoute(read()); window.scrollTo(0, 0); }; window.addEventListener("hashchange", on); return () => window.removeEventListener("hashchange", on); }, []);
  return route;
}

/* ---------- Start: give work, see what waits for me, see what is going on ---------- */
function Today() {
  const { all } = useDesk();
  const heard = useHeard();
  const waiting = all.filter(waits), going = all.filter(works);
  const [undone, setUndone] = React.useState(false);
  return (
    <Page title="For you" description={`Wednesday 23 December. ${waiting.length === 0 ? "Nothing waits for you." : waiting.length === 1 ? "One thing waits for you." : `${waiting.length} things wait for you.`}`}>
      <Kept app="Engagements" />
      {waiting.length > 0 && <Section title="Review and decide"><WorkRows label="Review and decide" items={waiting} /></Section>}
      {going.length > 0 && <Section title="Being worked on"><WorkRows label="Being worked on" items={going} /></Section>}
      <Section title="Done without asking you" folds="open" description="You allowed these. You can take them back." actions={<Button variant="ghost" size="sm" onClick={() => go("agents")}>What they may do</Button>}>
        <List label="Done without asking you">
          <ListItem icon="sell" title={undone ? "Health of DORA readiness is On track again" : "Set DORA readiness to At risk"} description={undone ? "You took this back" : "The gap analysis is four days behind the plan"} meta="08:51" actions={<Button size="sm" variant="secondary" onClick={() => setUndone(!undone)}>{undone ? "Do it again" : "Undo"}</Button>} />
          <ListItem icon="upload_file" title="Filed 4 documents from Nordic Bank" description="DORA readiness, Documents" meta="08:15" actions={<Button size="sm" variant="secondary" onClick={() => go("engagements/E-318")}>Look</Button>} />
        </List>
      </Section>
      <Section title="What came of your feedback" actions={<Button variant="ghost" size="sm" onClick={() => go("feedback")}>All of it</Button>}>
        <FeedbackRows label="What came of your feedback" items={heard.filter((h) => h.outcome).slice(0, 2)} />
      </Section>
      <Grid tile="sm">
        <Stat label="Engagements at risk" value="3" description="Of 12"><Sparkline summary="Between 2 and 5 engagements at risk in the last eight weeks" values={[2, 3, 3, 5, 5, 4, 4, 3]} /></Stat>
        <Stat label="Open findings" value="17" delta="−5 this week" trend="down" accent><Sparkline summary="Open findings fell from 31 to 17 in eight weeks" values={[26, 28, 31, 30, 27, 24, 22, 17]} /></Stat>
        <Stat label="Time left in Q4" value="38 h" description="Of 460 planned"><Sparkline summary="Time left fell evenly from 460 to 38 hours over the quarter" values={[460, 398, 341, 290, 226, 160, 101, 38]} /></Stat>
      </Grid>
      <Tell label="Ask, or say anything" />
    </Page>
  );
}

/* ---------- The engagements by stage ---------- */
function StageBoard() {
  const [rows, setRows] = React.useState(engagements);
  const items: BoardItem[] = rows.map((e) => ({ id: e.id, column: e.stage, title: e.title, description: e.client, meta: e.due, href: `#/engagements/${e.id}`, trailing: <Avatar name={e.lead} size="sm" /> }));
  return (
    <Page title="Register" actions={<ViewToggle view="board" />}>
      <Board label="Engagements by stage" columns={stages.map((s) => ({ id: s, label: s }))} items={items}
        onMove={(id, column) => { const before = rows; setRows(rows.map((r) => (r.id === id ? { ...r, stage: column } : r))); toast.add({ title: `Moved to ${column}`, actionProps: { children: "Undo", onClick: () => setRows(before) } }); }} />
    </Page>
  );
}
const ViewToggle = ({ view }: { view: string }) => <ToggleGroup aria-label="View" value={[view]} onValueChange={([next]) => { if (next) go(next === "board" ? "board" : "engagements"); }}><ToggleGroupItem value="list" icon="list">List</ToggleGroupItem><ToggleGroupItem value="board" icon="view_kanban">Board</ToggleGroupItem></ToggleGroup>;

/* ---------- Register: many records ---------- */
const columns: DataTableColumn<Engagement>[] = [
  { accessorKey: "title", header: "Engagement", meta: { stacked: "title" } },
  { accessorKey: "client", header: "Client", meta: { stacked: "description" } }, { accessorKey: "lead", header: "Lead", meta: { stacked: "description" } },
  { accessorKey: "health", header: "Health", meta: { stacked: "trailing" }, cell: ({ row }) => <Status level={row.original.level}>{row.original.health}</Status> },
  { accessorKey: "due", header: "Due", meta: { stacked: "description" } }, { accessorKey: "hours", header: "Hours", meta: { numeric: true, stacked: "hidden" } },
  { id: "weeks", header: "Last 8 weeks", enableSorting: false, meta: { stacked: "hidden" }, cell: ({ row }) => <Sparkline min={0} max={90} values={weeks(row.original)} summary={`${weeks(row.original)[7]} hours last week`} /> },
];
function Register() {
  const [health, setHealth] = React.useState<string[]>(["At risk", "Late"]);
  const [tab, setTab] = React.useState("all");
  const shown = tab === "attention" ? engagements.filter((e) => health.includes(e.health)) : tab === "mine" ? engagements.filter((e) => e.lead === "Anna Lindqvist") : engagements;
  return (
    <Page title="Register" actions={<><ViewToggle view="list" />
      <DropdownMenu><DropdownMenuTrigger render={<Button variant="ghost" icon="more_horiz" aria-label="More actions" />} /><DropdownMenuContent align="end"><DropdownMenuItem icon="add" onClick={() => go("new")}>New engagement, by hand</DropdownMenuItem><DropdownMenuItem icon="bookmark_add" onClick={say("View saved")}>Save view</DropdownMenuItem><DropdownMenuItem icon="download" onClick={say("List exported")}>Export</DropdownMenuItem></DropdownMenuContent></DropdownMenu></>}>
      <Tabs value={tab} onValueChange={(v) => setTab(v as string)}>
        <TabsList aria-label="Saved views"><TabsTrigger value="all">All</TabsTrigger><TabsTrigger value="mine">Mine</TabsTrigger><TabsTrigger value="attention">Needs attention</TabsTrigger></TabsList>
        {["all", "mine", "attention"].map((v) => <TabsContent key={v} value={v}>
          {v === "attention" && <Stack direction="row" gap="xs">{health.map((h) => <Tag key={h} onRemove={() => setHealth(health.filter((x) => x !== h))}>{h}</Tag>)}</Stack>}
          <DataTable data={shown} columns={columns} getRowId={(e) => e.id} getRowHref={(e) => `#/engagements/${e.id}`} caption={`${shown.length} engagements`} searchPlaceholder="Search engagements" selectable pageSize={12}
            selectionActions={(ids) => <><Button size="sm" icon="auto_awesome" onClick={() => go(`give/${ids.join("+")}`)}>Give a task</Button><Button size="sm" variant="secondary" onClick={say("Archived")}>Archive</Button></>} />
        </TabsContent>)}
      </Tabs>
    </Page>
  );
}

/* ---------- One record ---------- */
function Record({ item }: { item: Engagement }) {
  const here = useDesk().all.filter((w) => w.about?.id === item.id);
  return (
    <Page breadcrumb={[{ label: "Register", href: "#/engagements" }, { label: item.title }]} title={item.title} description={`${item.client} · ${item.id}`}
      actions={<><Status level={item.level} pill>{item.health}</Status>
        <DropdownMenu><DropdownMenuTrigger render={<Button variant="ghost" icon="more_horiz" aria-label="More actions" />} /><DropdownMenuContent align="end"><DropdownMenuItem icon="edit">Edit by hand</DropdownMenuItem><DropdownMenuItem icon="content_copy">Duplicate</DropdownMenuItem><DropdownMenuItem icon="archive">Archive</DropdownMenuItem></DropdownMenuContent></DropdownMenu></>}>
      <Columns side={<>
        <Section title="Details"><Facts items={[{ label: "Client", value: item.client }, { label: "Lead", value: item.lead }, { label: "Stage", value: item.stage }, { label: "Due", value: item.due }, { label: "Team", value: <AvatarGroup><Avatar size="sm" name="Anna Lindqvist" /><Avatar size="sm" name="Erik Hansen" /><Avatar size="sm" name="Sofia Berg" /></AvatarGroup> }]} /></Section>
        <Section title="Hours"><Meter label="Used" value={item.hours} max={460} format={{ style: "unit", unit: "hour" }} /></Section></>}>
        {here.length > 0 && <Section title="Work on this" actions={<Button variant="ghost" size="sm" onClick={() => go("work")}>All work</Button>}><WorkRows label="Work on this" items={here} /></Section>}
        <Tabs defaultValue="activity"><TabsList aria-label="Engagement"><TabsTrigger value="activity">Activity</TabsTrigger><TabsTrigger value="findings">Findings (3)</TabsTrigger><TabsTrigger value="documents">Documents</TabsTrigger></TabsList>
          <TabsContent value="activity"><Section title="Activity">
            <Timeline label="Activity">
              <TimelineItem icon="auto_awesome" title="The planner set health to At risk" meta="Today, 08:51">The gap analysis is four days behind the plan.</TimelineItem>
              <TimelineItem icon="auto_awesome" title="The filing agent filed 4 documents from the client" meta="Today, 08:15" />
              <TimelineItem leading={<Avatar size="sm" name="Anna Lindqvist" />} title="Anna Lindqvist approved the scope" meta="12 / 19">Drafted by the planner.</TimelineItem>
              <TimelineItem leading={<Avatar size="sm" name="Sofia Berg" />} title="Sofia Berg added 3 findings" meta="12 / 17" />
              <TimelineItem icon="flag" title="The engagement started" meta="11 / 02" />
            </Timeline></Section></TabsContent>
          <TabsContent value="findings"><Section title="Findings"><List label="Findings"><ListItem title="No tested exit plan for the cloud provider" description="ICT third-party risk" trailing={<Status level="high">High</Status>} href="#/engagements/E-318" /><ListItem title="Incident classification takes too long" description="Incident reporting" trailing={<Status level="medium">Medium</Status>} href="#/engagements/E-318" /><ListItem title="Register lacks two subcontractors" description="Register of information" trailing={<Status level="low">Low</Status>} href="#/engagements/E-318" /></List></Section></TabsContent>
          <TabsContent value="documents"><Empty icon="description" title="No documents yet" description="An agent can ask the client for them. You read the message before it goes." actions={<><Button icon="auto_awesome" onClick={() => go(`give/${item.id}`)}>Have them asked for</Button><Button variant="secondary" icon="upload">Add by hand</Button></>} /></TabsContent>
        </Tabs>
      </Columns>
    </Page>
  );
}

/* ---------- The same by hand: a form in steps ---------- */
const steps = [{ label: "Client" }, { label: "Scope" }, { label: "Documents" }, { label: "Review" }];
function New() {
  const [step, setStep] = React.useState(Number(window.location.hash.split("/")[2] ?? 1));
  const [files, setFiles] = React.useState<UploadedFile[]>([{ id: "1", name: "Register of information 2026.xlsx", description: "1.8 MB" }, { id: "2", name: "ICT risk framework, board version.pdf", progress: 64 }, { id: "3", name: "Incident log.zip", error: "This file type is not accepted. Add a PDF, Word or Excel file." }]);
  return (
    <Page title="New engagement" width="narrow">
      <Kept app="Engagements" />
      <Steps label="New engagement" items={steps} step={step} onStepChange={setStep} />
      <Form onSubmit={(e) => { e.preventDefault(); if (step < 4) setStep(step + 1); else { toast.add({ title: "Engagement created", type: "success" }); go("engagements"); } }}>
        <Stack>
          {step === 1 && <><Field label="Client"><Input defaultValue="Nordic Bank" /></Field><Field label="Contact at the client"><Input placeholder="Name" /></Field></>}
          {step === 2 && <><Field label="Name"><Input defaultValue="DORA readiness" /></Field><Grid><Field label="Lead"><Select items={{ a: "Anna Lindqvist", e: "Erik Hansen" }} defaultValue="a"><SelectTrigger /><SelectContent><SelectItem value="a">Anna Lindqvist</SelectItem><SelectItem value="e">Erik Hansen</SelectItem></SelectContent></Select></Field><Field label="Due"><DatePicker /></Field></Grid><Field label="Scope" optional><Textarea /></Field></>}
          {step === 3 && <Section title="Documents from the client" description="The team can read them as soon as they are here."><FileUpload label="Choose files or drop them here" description="PDF, Word or Excel, up to 50 MB each" multiple files={files} onRemove={(id) => setFiles(files.filter((f) => f.id !== id))} onFilesAdd={(add) => setFiles([...files, ...add.map((f) => ({ id: f.name, name: f.name, description: `${Math.ceil(f.size / 1024)} kB` }))])} /></Section>}
          {step === 4 && <Section title="Check before you create it"><Facts items={[{ label: "Client", value: "Nordic Bank" }, { label: "Name", value: "DORA readiness" }, { label: "Lead", value: "Anna Lindqvist" }, { label: "Documents", value: "2 files" }]} /></Section>}
          <ActionBar><Button variant="secondary" onClick={() => (step > 1 ? setStep(step - 1) : go("engagements"))}>{step > 1 ? "Back" : "Cancel"}</Button><Button type="submit">{step < 4 ? "Continue" : "Create"}</Button></ActionBar>
        </Stack>
      </Form>
    </Page>
  );
}

/* ---------- Settings: saved as they are changed ---------- */
const areas = [["you", "You", "person", "Name, language and time zone"], ["notices", "Notifications", "notifications", "What reaches you, and where"], ["look", "Appearance", "contrast", "Theme and density"], ["people", "People and access", "group", "12 people"], ["connections", "Connections", "link", "Calendar, documents, time"]];
function Settings({ area }: { area?: string }) {
  const it = areas.find((a) => a[0] === area);
  const [theme, setTheme] = React.useState("system");
  return (
    <SplitView listLabel="Settings" onBack={() => go("settings")} backLabel="Settings"
      list={<><Page title="Settings" titleAs={it ? "h2" : "h1"} /><List label="Settings">{areas.map(([id, title, icon, d]) => <ListItem key={id} icon={icon} title={title} description={d} href={`#/settings/${id}`} selected={id === area} />)}</List></>}
      placeholder={<Empty icon="settings" title="Choose what to change" />}
      detail={it && <Page key={it[0]} title={it[1]} width="narrow">
        {area === "look" ? <>
          <Section title="Theme"><Stack gap="sm"><ToggleGroup aria-label="Theme" value={[theme]} onValueChange={(v) => { if (v[0]) setTheme(v[0]); }}><ToggleGroupItem value="system">Like the device</ToggleGroupItem><ToggleGroupItem value="light">Light</ToggleGroupItem><ToggleGroupItem value="dark">Dark</ToggleGroupItem></ToggleGroup></Stack></Section>
          <Section title="Lists and tables"><List label="Lists and tables"><ListItem title="Compact" description="Shows more rows at once. Touch screens keep their larger rows." actions={<Switch aria-label="Compact" defaultChecked={document.documentElement.dataset.advDensity === "compact"} onCheckedChange={(on) => { if (on) document.documentElement.dataset.advDensity = "compact"; else delete document.documentElement.dataset.advDensity; }} />} /></List></Section>
          <Text>Changes are saved at once.</Text></>
        : <><Section title="By email"><List label="By email"><ListItem title="Something waits for my decision" description="At once, or gathered every hour" actions={<Switch aria-label="Something waits for my decision" defaultChecked />} /><ListItem title="A client replies" actions={<Switch aria-label="A client replies" defaultChecked />} /><ListItem title="Weekly summary" description="Every Monday morning" actions={<Switch aria-label="Weekly summary" />} /></List></Section><Text>Changes are saved at once.</Text></>}
      </Page>} />
  );
}

/* ---------- The work: what is going on, and what waits ---------- */
const finding = `Three of the 14 contracts have **no exit plan**. DORA asks for one where the service supports a critical function, and that is the case for two of them [1, 2].

| Contract | Supplier | Critical | Renewal |
| --- | --- | --- | --- |
| Cloud hosting | Norrsken Drift | Yes | 2027 / 03 / 31 |
| Payment messages | Baltic Switch | Yes | 2027 / 06 / 30 |
| Archive | Papperslösa | No | 2028 / 01 / 31 |

### What I suggest

1. Start with **Cloud hosting**. It can be ended until 2027 / 01 / 31, so there is still time to ask for changes [3].
2. Use the wording from [the template for exit plans](#/engagements/E-318), clause \`12.4\`.
3. Leave the archive until the next review.

### How a contract gets its exit plan

\`\`\`mermaid
flowchart TD
  A([Contract expires]) --> B{"Critical function? [1]"}
  B -->|Yes| C{Exit plan in place?}
  B -->|No| D[Renew as before]
  C -->|Yes| E["Check clause 12.4 [4]"]
  C -->|No| F[Draft an exit plan]
  E --> G[Review with the client]
  F --> G
  G --> H([Sign])
  D --> H
\`\`\``;

const findingSources: Source[] = [
  { number: 1, title: "DORA, article 28", description: "A contract that supports a critical function needs an exit plan.", meta: "Regulation (EU) 2022/2554" },
  { number: 2, title: "Outsourcing register", description: "14 contracts. Cloud hosting and Payment messages support a critical function.", meta: "Nordic Bank, 2026 / 12 / 15", href: "#/engagements/E-318" },
  { number: 3, title: "Contract with Norrsken Drift", description: "Two months’ notice before the renewal on 2027 / 03 / 31.", meta: "Clause 11.2" },
  { number: 4, title: "Template for exit plans", description: "The wording that Advisense suggests for the end of a contract.", meta: "Clause 12.4" },
];

const search = `{
  "folder": "Nordic Bank/Outsourcing",
  "words": ["exit", "termination", "transition"]
}`;
const hits = Array.from({ length: 24 }, (_, i) => `Contract-${String(i + 1).padStart(2, "0")}.pdf  clause ${8 + (i % 6)}.${1 + (i % 4)}  ${["exit plan", "termination", "transition support"][i % 3]}`).join("\n");
const clause = `diff --git a/Exit-plan-cloud.md b/Exit-plan-cloud.md
--- a/Exit-plan-cloud.md
+++ b/Exit-plan-cloud.md
@@ -3,3 +3,4 @@
 12.4 Exit
-The supplier helps with the move for 30 days.
+The supplier helps with the move for 180 days,
+and hands over all data in an open format.
 12.5 Costs
`;

const about = (rows: Engagement[]): Work["about"] => ({ label: rows.length === 1 ? `${rows[0].title}, ${rows[0].client}` : `${rows.length} engagements`, href: `#/engagements/${rows[0].id}`, id: rows[0].id });
const on = (id: string) => about(engagements.filter((e) => e.id === id));

/** The way through the contracts, drawn once they are read. */
const outcome = (
  <NodeGraph summary="Three of 14 contracts have no exit plan, and two of those support a critical function" nodes={[
    { id: "all", label: "14 contracts", kind: "store" }, { id: "plan", label: "Exit plan in place?", kind: "decision" }, { id: "ok", label: "Meets the requirements", description: "11 contracts" },
    { id: "critical", label: "Critical function?", kind: "decision" }, { id: "late", label: "Needs an exit plan now", description: "Cloud hosting, Payment messages" }, { id: "later", label: "At the next review", description: "Archive" },
  ]} links={[{ from: "all", to: "plan" }, { from: "plan", to: "ok", label: "Yes" }, { from: "plan", to: "critical", label: "No" }, { from: "critical", to: "late", label: "Yes" }, { from: "critical", to: "later", label: "No" }]} />
);
const wording = `diff --git a/Findings-sanctions-screening.md b/Findings-sanctions-screening.md
--- a/Findings-sanctions-screening.md
+++ b/Findings-sanctions-screening.md
@@ -6,3 +6,4 @@
 2. Lists are updated too seldom
-The bank fails to update its lists.
+The list was 14 days old when we tested it on 2026 / 12 / 16. The bank's own rule is one day.
 Rating: High
+Suggested: update every night, and alert when an update fails.
`;

const work: Work[] = [
  {
    id: "W-38", title: "Findings for Nordic Bank, before they go out", about: on("E-311"), agent: "Reviewer", stage: "asking", given: "Yesterday, 16:20", needs: "5 days late", level: "high",
    task: "Go through Sofia’s findings on the sanctions screening. Make them ready for the client, and check every number against our tests.",
    steps: [{ title: "Read the findings", now: "Reading 3 findings", result: "3 findings, 2 pages" }, { title: "Check the numbers", now: "Checking 11 numbers", result: "11 numbers against the test results. One was wrong and is corrected" }, { title: "Rewrite what is unclear", now: "Rewriting", result: "One finding rewritten", details: <FileDiff diff={wording} titleAs="h3" /> }], at: 3, since: 0, over: "Checked 3 findings and 11 numbers", seconds: 212,
    result: <>
      <Markdown text="The findings are ready. **I rewrote one of the three**, because it said that the bank fails but not how. The ratings are Sofia’s, and I agree with them." titleAs="h2" />
      <FileDiff diff={wording} titleAs="h2" />
      <Facts items={[{ label: "Alerts tested", before: "2,140", value: "2,410" }, { label: "Built on", value: "Test results of 2026 / 12 / 16, and Sofia Berg’s notes" }, { label: "Not checked", value: "Whether the bank has updated its list since the test" }]} />
    </>,
    question: { title: "Send the findings to Lars Holm at Nordic Bank?", description: "They leave Advisense. This can’t be taken back.", options: [{ value: "send", label: "Send them" }], answers: { send: "Sent to Lars Holm by Anna Lindqvist" }, children: <Attachment name="Findings-sanctions-screening.pdf" description="2 pages" /> },
    talk: [],
  },
  {
    id: "W-40", title: "DORA readiness needs more time", about: on("E-318"), agent: "Planner", stage: "asking", given: "08:51", from: "Every morning", needs: "Choose a way", level: "medium",
    task: "Look at every engagement. If one won’t be done in time, tell me what we can do about it.",
    steps: [{ title: "Compare hours with the plan", now: "Comparing hours", result: "12 engagements. One is behind" }, { title: "See who is free", now: "Looking at January", result: "Sofia Berg, from 2027 / 01 / 11" }, { title: "Work out the ways to go on", now: "Working out the ways", result: "3 ways" }], at: 3, since: 0, over: "Looked at 12 engagements", seconds: 48,
    result: <>
      <Markdown text="DORA readiness is **four days behind**, because the outsourcing register came in late. As it is now, it is done on 2027 / 02 / 04 and not on 2027 / 01 / 29. The other eleven are fine." titleAs="h2" />
      <Facts items={[{ label: "Ready", before: "2027 / 01 / 29", value: "2027 / 02 / 04" }, { label: "Hours", before: "412", value: "460" }, { label: "Not known", value: "If Nordic Bank needs the report before its board meets" }]} />
    </>,
    question: { title: "How do you want to go on?", words: true, undo: true, options: [{ value: "sofia", label: "Bring in Sofia Berg", description: "Free from 2027 / 01 / 11. The date holds.", accent: true }, { value: "date", label: "Ask Nordic Bank for a new date", description: "I write the message, and you read it before it goes." }, { value: "scope", label: "Leave out the archive", description: "Saves about 20 hours. It has to be done before the summer." }], answers: { sofia: "Sofia Berg is planned in from 2027 / 01 / 11", date: "The message to Nordic Bank is being written", scope: "The archive is left out for now" } },
    talk: [],
  },
  {
    id: "W-36", title: "Exit plan for cloud hosting", about: on("E-318"), agent: "Contract reader", stage: "asking", given: "Yesterday, 10:04", needs: "Read and send", level: "medium",
    task: "Which contracts in the register have no exit plan? Draft one for the most urgent.",
    steps: [
      { title: "Searched the client’s documents", now: "Searching", result: "14 contracts in 3 folders", details: <><CodeBlock title="Asked for" code={search} /><CodeBlock title="Found" lines={6} code={hits} /></> },
      { title: "Read 14 contracts", now: "Reading", result: "212 pages. Two contracts from 2019 are missing, because the old archive was closed", ends: "flagged" },
      { title: "Drafted a new clause 12.4", now: "Drafting", result: "From the template for exit plans", details: <FileDiff diff={clause} titleAs="h3" /> },
    ], at: 3, since: 0, over: "Read 14 contracts and drafted a clause", seconds: 67,
    result: <Markdown text={finding} sources={findingSources} />,
    question: { title: "Send the draft to Lars Holm at Nordic Bank?", description: "It leaves Advisense. Nothing is sent until you have answered.", options: [{ value: "no", label: "Don’t send it" }, { value: "send", label: "Send it" }], no: "no", answers: { send: "Sent to Lars Holm by Anna Lindqvist", no: "Not sent" }, children: <><Facts items={[{ label: "To", value: "lars.holm@nordicbank.example" }, { label: "Subject", value: "Exit plan for cloud hosting" }]} /><Attachment name="Exit-plan-cloud.docx" description="24 kB" /></> },
    talk: [],
  },
  {
    id: "W-35", title: "Your hours for this week", agent: "Planner", stage: "asking", given: "07:30", from: "Every Wednesday", needs: "Ready", level: "low",
    task: "Fill in my hours from my calendar and the documents I worked in.",
    steps: [{ title: "Read your calendar", now: "Reading your calendar", result: "11 meetings" }, { title: "Match them with engagements", now: "Matching", result: "All but one" }], at: 2, since: 0, over: "Read 11 meetings and 6 documents", seconds: 21,
    result: <Facts items={[{ label: "DORA readiness", before: "0 h", value: "14 h" }, { label: "Incident response exercise", before: "0 h", value: "9 h" }, { label: "Internal", before: "0 h", value: "3 h" }, { label: "Left out", value: "“Coffee with Maja”, Tuesday 14:00. I couldn’t tell what it was for" }]} />,
    question: { title: "Report these 26 hours?", options: [{ value: "yes", label: "Report them" }], answers: { yes: "26 hours reported" }, undo: true }, talk: [],
  },
  {
    id: "W-41", title: "Check the outsourcing register", about: on("E-326"), agent: "Contract reader", stage: "running", given: "10:06",
    task: "Check Skagen’s outsourcing register against the DORA requirements, and write up what is missing.",
    steps: [
      { title: "Find the contracts", now: "Searching the client’s documents", about: "outsourcing, supplier, SLA", result: "14 contracts in 3 folders" },
      { title: "Read the contracts", now: "Reading 14 contracts", about: "Contract-cloud-hosting-2026.pdf", result: "212 pages" },
      { title: "Compare with the DORA requirements", now: "Comparing with the DORA requirements", about: "Article 28, exit strategies", result: "3 contracts have no exit plan" },
      { title: "Write the findings", now: "Writing 3 findings", about: "Draft for Anna Lindqvist", result: "3 findings to review" },
    ], at: 1, since: Date.now() - 74e3, over: "Read 14 contracts and wrote 3 findings", seconds: 0, needs: "3 findings",
    result: <><Markdown text="**Three of 14 contracts have no exit plan.** Two of them support a critical function, so they need one now. The third can wait for the next review." titleAs="h2" />{outcome}</>,
    question: { title: "Add the three findings to the engagement?", description: "The team sees them. Nothing goes to the client.", options: [{ value: "add", label: "Add them" }], answers: { add: "3 findings added" }, undo: true }, talk: [],
  },
  {
    id: "W-34", title: "Hours reported by Fjord Invest", agent: "Reporter", stage: "failed", given: "08:12", from: "Every Wednesday", needs: "Two days differ",
    task: "Fetch the hours that Fjord Invest reported last week, and compare them with ours.",
    steps: [
      { title: "Read our hours", now: "Reading 5 time sheets", result: "64 hours" },
      { title: "Read the approved changes", now: "Looking for changes", result: "There were none last week", ends: "skipped" },
      { title: "Fetch the client’s hours", now: "Opening the client’s portal", result: "61 hours", fails: "The portal of Fjord Invest did not answer. Nothing was changed." },
      { title: "Compare them", now: "Comparing 5 people", result: "Two days differ", ends: "flagged" },
    ], at: 2, since: Date.now(), over: "Compared 5 time sheets with the client’s", seconds: 0,
    result: <Facts items={[{ label: "Ours", value: "64 h" }, { label: "Fjord Invest", value: "61 h" }, { label: "Differs", value: "Tuesday and Thursday, Erik Hansen" }]} />,
    question: { title: "Ask Erik about the two days?", options: [{ value: "ask", label: "Ask him" }], answers: { ask: "Erik Hansen is asked" }, undo: true }, talk: [],
  },
  {
    id: "W-33", title: "Weekly status report", agent: "Reporter", stage: "done", given: "Monday, 08:00", from: "Every Monday", task: "Write the status report for all engagements and send it to the partners.",
    steps: [{ title: "Collect the reported hours", now: "Collecting", result: "2,747 hours" }, { title: "Write the report", now: "Writing", result: "2 pages" }], at: 2, since: 0, over: "Wrote 2 pages about 12 engagements", seconds: 95,
    result: <Attachment name="Status-week-51.pdf" description="2 pages" />, question: { title: "Send the report to the partners?", options: [], answers: {} }, answer: "Sent to 4 partners by Anna Lindqvist, Monday 08:40", talk: [],
  },
];

/** What Anna said while she worked. She never opened a form for it. */
saidBefore([
  { id: 5, text: "Never say that a client fails. Say what we saw.", page: "Findings for Fjord Invest", to: "Reviewer", when: "12 / 18", outcome: { label: "In use", level: "low" } },
  { id: 4, text: "Go through Sofia’s findings on the sanctions screening. Make them ready for the client.", page: "For you", when: "12 / 18" },
  { id: 3, text: "The dates are hard to read on my phone", page: "Register", when: "12 / 17", outcome: { label: "Fixed today", level: "low" } },
  { id: 2, text: "Which contracts in the register have no exit plan?", page: "DORA readiness", when: "12 / 17" },
  { id: 1, text: "I wish the board remembered which client I look at", page: "Register", when: "12 / 11", outcome: { label: "Being built", level: "info" } },
]);

/** Tasks that come back. */
const again = [
  { title: "Status note", task: "Write a status note on DORA readiness for Nordic Bank, half a page." },
  { title: "New engagement", task: "Set up a new engagement for Fjord Invest: AML model validation, Erik leads it, due 12 February." },
  { title: "Meeting preparation", task: "Prepare me for the next meeting with Baltic Lending: what is open, what was promised, what they will ask." },
];

/** The pretend agent finds the engagement in what was written, and always writes a status note from its record. */
const understand: React.ComponentProps<typeof WorkProvider>["understand"] = (task, given) => {
  const hit = engagements.find((e) => e.id === given?.id) ?? engagements.find((e) => task.toLowerCase().includes(e.title.toLowerCase())) ?? engagements.find((e) => task.toLowerCase().includes(e.client.split(" ")[0].toLowerCase()));
  const e = hit ?? engagements[0];
  return {
    title: task.length > 60 ? `${task.slice(0, 57).trimEnd()}…` : task, about: given ?? about([e]), agent: "Reporter", needs: "Read the draft",
    plan: [{ label: "About", value: hit ? `${e.title}, ${e.client}` : `${e.title}, ${e.client}. You named none, so this is my guess` }, { label: "You get", value: "A note of half a page" }, { label: "I read", value: "The plan, the reported hours and the open findings" }, { label: "Ready", value: "In less than a minute" }, { label: "I ask you", value: "Before anything is saved or sent" }],
    steps: [{ title: "Read the record", now: `Reading ${e.title}`, about: e.id, result: `${e.stage}, ${e.health.toLowerCase()}, due ${e.due}` }, { title: "Read hours and findings", now: "Reading hours and findings", about: "Last 8 weeks", result: `${e.hours} hours` }, { title: "Write the note", now: "Writing the note", result: "Half a page" }],
    over: "Read the record and wrote a note", seconds: 0,
    result: <Markdown titleAs="h2" text={`### ${e.title}, ${e.client}\n\n**${e.health}.** The work is ${e.stage === "Done" ? "done" : `due ${e.due}`}, and ${e.lead} leads it. ${e.hours ? `${e.hours} hours are reported so far` : "No hours are reported yet"}.\n\n- Next: agree on the next step with ${e.client}\n- Not checked: what was said in meetings without minutes\n\n*This demo’s agent always writes a status note, whatever you ask for.*`} />,
    question: { title: "Save the note with the engagement?", description: "The team can read it. Nothing goes to the client.", options: [{ value: "save", label: "Save it" }], answers: { save: `Saved with ${e.title}` }, undo: true },
  };
};

/* ---------- What each agent may do without asking ---------- */
const may = { self: "Does it itself", ask: "Asks first", never: "Never" };
const agents = [
  { id: "reader", name: "Contract reader", does: "Reads contracts and compares them with rules", icon: "description", rules: [["Read the client’s documents", "self"], ["Add findings to an engagement", "ask"], ["Change a rating", "never"]] },
  { id: "planner", name: "Planner", does: "Follows hours and dates, and warns early", icon: "event", rules: [["Change the health of an engagement", "self"], ["Move a date", "ask"], ["Plan people in", "ask"], ["Report your hours", "ask"]] },
  { id: "reviewer", name: "Reviewer", does: "Checks what others wrote before it goes out", icon: "rate_review", rules: [["Correct spelling and numbers", "self"], ["Rewrite a finding", "ask"]] },
  { id: "reporter", name: "Reporter", does: "Writes notes, minutes and reports", icon: "summarize", rules: [["Save a draft", "self"], ["Share a note with the team", "ask"]] },
];
function Agents({ selected }: { selected?: string }) {
  const { all } = useDesk();
  const heard = useHeard();
  const agent = agents.find((a) => a.id === selected);
  const told = heard.filter((h) => h.to === agent?.name);
  const jobs = all.filter((w) => w.agent === agent?.name);
  return (
    <SplitView listLabel="Agents" onBack={() => go("agents")} backLabel="Agents"
      list={<><Page title="Agents" titleAs={agent ? "h2" : "h1"} /><List label="Agents">{agents.map((a) => <ListItem key={a.id} icon={a.icon} title={a.name} description={a.does} trailing={all.some((w) => w.agent === a.name && works(w)) && <Status level="info" busy>Working</Status>} href={`#/agents/${a.id}`} selected={a.id === selected} />)}</List></>}
      placeholder={<Empty icon="smart_toy" title="Select an agent" description="What it may do without asking you, and what it has done." />}
      detail={agent && <Page key={agent.id} title={agent.name} description={agent.does} width="narrow">
        <Section title="What it may do" description="Changes are saved at once.">
          <List label="What it may do">
            {agent.rules.map(([rule, now]) => <ListItem key={rule} title={rule} actions={<Select items={may} defaultValue={now}><SelectTrigger aria-label={rule} /><SelectContent>{Object.entries(may).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}</SelectContent></Select>} />)}
            <ListItem title="Send something to a client" description="The same for every agent. It can’t be changed." trailing={<Tag>Asks first</Tag>} />
          </List>
        </Section>
        {told.length > 0 && <Section title="What you told it" description="It learns from what you say while you review. What you remove, it forgets."><FeedbackRows label="What you told it" items={told} /></Section>}
        {jobs.length > 0 && <Section title="Its work"><WorkRows label="Its work" items={jobs} /></Section>}
      </Page>} />
  );
}

/* ---------- When something is missing ---------- */
/** A list that can't be read the first time. */
function Unread() {
  const [clients, setClients] = React.useState<string[]>();
  const [error, setError] = React.useState<Error | undefined>(new Error("timeout"));
  const read = () => new Promise<void>((done) => { setTimeout(() => { setClients(["Nordic Bank", "Fjord Invest"]); setError(undefined); done(); }, 900); });
  return <Loaded data={clients} error={error} onRetry={read} explain={() => "The register didn’t answer. Everything else here still works."}>{(all) => <List label="Clients">{all.map((c) => <ListItem key={c} title={c} />)}</List>}</Loaded>;
}
/** An answer that doesn't come through the first time. */
function Unsent() {
  const [tries, setTries] = React.useState(0);
  const [answer, setAnswer] = React.useState<string>();
  const send = async () => { await new Promise((done) => { setTimeout(done, 700); }); if (!tries) { setTries(1); throw new Error("offline"); } setAnswer("Sent by Anna Lindqvist"); };
  return <Question icon="mail" title="Send the plan to Lars Holm?" options={[{ value: "no", label: "Don’t send" }, { value: "yes", label: "Send", accent: true }]} hideOwnWords onAnswer={send} explain={() => "Not sent: the mail server didn’t answer. Try again."} answer={answer} />;
}
function States() {
  return (
    <Page title="When something is missing"><Grid tile="lg">
      <Section title="Nothing yet"><Empty icon="work" title="No engagements yet" description="They show here as soon as you are added to one." actions={<Button icon="add">New engagement</Button>} /></Section>
      <Section title="On its way"><Stack gap="sm"><Skeleton width="50%" /><Skeleton /><Skeleton /><Skeleton width="70%" /><Progress label="Building the report" value={42} /></Stack></Section>
      <Section title="No access"><Empty icon="lock" title="You can’t open this engagement" description="Anna Lindqvist leads it and can give you access." actions={<Button variant="secondary">Ask for access</Button>} /></Section>
      <Section title="It could not be read"><Unread /></Section>
      <Section title="An answer that didn’t come through"><Unsent /></Section>
      <Section title="No connection"><Empty icon="cloud_off" title="You are offline" description="What you wrote is kept here and is sent when you are back." actions={<Button variant="secondary" icon="refresh">Try again</Button>} /></Section>
    </Grid></Page>
  );
}

function SignIn() {
  return (
    <AppShell title="Engagements" homeHref="#/" actions={labButton}>
      <Page position="center" title="Sign in" description="Use your Advisense account."><Section title="Welcome back"><Stack gap="sm"><Button size="lg" icon="login" onClick={() => go("today")}>Continue with Advisense</Button><Text>Clients use the link in their invitation.</Text></Stack></Section></Page>
    </AppShell>
  );
}

function App() {
  const [view, sub] = useRoute();
  const { all } = useDesk();
  const ask = useAsk();
  const at = (v: string) => view === v;
  const [client, setClient] = React.useState("all");
  if (at("signin")) return <SignIn />;
  const navigation: SideNavSection[] = [
    { items: [
      { label: "For you", href: "#/today", icon: "inbox", current: at("today") || view === "", count: all.filter(waits).length || undefined }, { label: "Work", href: "#/work", icon: "rate_review", current: at("work") || at("give") },
      { label: "Register", href: "#/engagements", icon: "work", current: at("engagements") || at("board") || at("new") }, { label: "Agents", href: "#/agents", icon: "smart_toy", current: at("agents") },
    ] },
  ];
  const item = engagements.find((e) => e.id === sub);
  const chosen = engagements.filter((e) => sub?.split("+").includes(e.id));
  /* Where one can write, that is the way to give a task. Everywhere else it is the main action, and knows what one looks at. */
  const canWrite = at("today") || view === "" || at("give") || at("feedback") || (at("work") && sub);
  return (
    <AppShell title={client === "all" ? "All clients" : client} view={navigation[0].items.find((i) => i.current)?.label ?? "Engagements"} homeHref={HOME} navigation={navigation} primaryAction={canWrite || at("new") || at("settings") ? null : { label: "Give a task", icon: "auto_awesome", href: item ? `#/give/${item.id}` : "#/give" }}
      titleMenu={<DropdownMenuRadioGroup value={client} onValueChange={(v) => setClient(v as string)}><DropdownMenuRadioItem value="all">All clients</DropdownMenuRadioItem>{["Nordic Bank", "Fjord Invest", "Baltic Lending"].map((c) => <DropdownMenuRadioItem key={c} value={c}>{c}</DropdownMenuRadioItem>)}</DropdownMenuRadioGroup>}
      actions={labButton} apps={ourApps("Engagements")}
      search={{ placeholder: "Find something, or say what you need done…", onAsk: ask, groups: [{ label: "Engagements", items: engagements.slice(0, 5).map((e) => ({ value: e.id, label: `${e.title}, ${e.client}`, icon: "work", onClick: () => go(`engagements/${e.id}`) })) }, { label: "By hand", items: [{ value: "new", label: "New engagement", icon: "add", onClick: () => go("new") }] }] }}
      account={{ name: "Anna Lindqvist", onSignOut: () => go("signin"), menu: <><DropdownMenuItem icon="settings" onClick={() => go("settings/look")}>Settings</DropdownMenuItem><DropdownMenuItem icon="chat" onClick={() => go("feedback")}>Your feedback</DropdownMenuItem><DropdownMenuItem icon="help">Help</DropdownMenuItem></> }}>
      {at("work") ? <WorkView selected={sub} /> : at("give") ? <Give key={sub} about={chosen.length ? about(chosen) : undefined} again={again} /> : at("agents") ? <Agents selected={sub} /> : at("board") ? <StageBoard /> : at("engagements") ? (item ? <Record key={item.id} item={item} /> : <Register />) : at("new") ? <New /> : at("settings") ? <Settings area={sub} /> : at("feedback") ? <Feedback app="Engagements" /> : at("states") ? <States /> : <Today />}
      <Toaster />
    </AppShell>
  );
}
const fill = pretendFill({ Client: "Fjord Invest", "Contact at the client": "Ingrid Solberg", Name: "AML model validation", Lead: "e", Due: "2027-02-12", Scope: "Validate the transaction monitoring model, and report to the board in March." });
const voice = pretendVoice("AML model validation for Fjord Invest, Erik leads it, due 12 February.");
createRoot(document.getElementById("root")!).render(<AdvisenseProvider onFill={fill} createRecorder={voice}><WorkProvider app="Engagements" start={work} understand={understand}><App /></WorkProvider></AdvisenseProvider>);
