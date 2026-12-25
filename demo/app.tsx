/**
 * Demo: "Engagements", a complete working app in the app look: a start page, a board, a register, a record, a task in
 * steps, settings, an assistant, sign-in and what is shown when something is missing. Built only from @advisense/ui.
 */
import * as React from "react";
import { createRoot } from "react-dom/client";
import {
  AdvisenseProvider, AppShell, Page, Section, Columns, Grid, Stack, SplitView, List, ListItem, ActionBar, Button, Stat, Sparkline, Alert, Status, Avatar, AvatarGroup, Empty, Text, Tag, Progress, Skeleton,
  Tabs, TabsList, TabsTrigger, TabsContent, Form, Field, Input, Textarea, Select, SelectTrigger, SelectContent, SelectItem, DatePicker, Switch, Facts, MessageBar, ToggleGroup, ToggleGroupItem, Meter,
  DataTable, DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuGroup, DropdownMenuSeparator, DropdownMenuRadioGroup, DropdownMenuRadioItem,
  Activity, Attachment, CodeBlock, CopyButton, FileDiff, Markdown, NodeGraph, Message, Question, Separator, CommandDialog, Toaster, toast, Board, Timeline, TimelineItem, Steps, FileUpload, Dictation, type QuestionAnswer, type UploadedFile, type BoardItem, type TimelineState, type DataTableColumn, type StatusLevel, type SideNavSection,
} from "@advisense/ui";
import { labButton } from "./lab-button";
import { pretendRecorder } from "./recorder";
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

/* ---------- Start: what waits for me ---------- */
function Today() {
  return (
    <Page title="Today" description="Wednesday 23 December. Two things wait for you.">
      <Columns side={<>
        <Section title="This week"><Stack gap="sm">
          <Meter label="Time reported" value={26} max={40} format={{ style: "unit", unit: "hour" }} />
          <Button variant="secondary" size="sm" icon="schedule" onClick={say("6 hours added to today")}>Report time</Button></Stack>
        </Section>
        <Section title="Latest">
          <Timeline label="Latest">
            <TimelineItem icon="check" title="Maja approved the test plan" meta="09:42">Baltic Lending, ICAAP support</TimelineItem>
            <TimelineItem icon="upload" title="4 documents came in" meta="08:15">Nordic Bank, DORA readiness</TimelineItem>
            <TimelineItem icon="chat" title="Lars Holm replied" meta="Yesterday">“The register is ready for your review.”</TimelineItem>
          </Timeline>
        </Section></>}>
        <Section title="Waiting for you" actions={<Button variant="ghost" size="sm" onClick={() => go("work")}>All work</Button>}>
          <List label="Waiting for you">
            <ListItem icon="rate_review" title="Review findings before they go to the client" description="Nordic Bank · Sanctions screening test" meta="5 days late" trailing={<Status level="high">Late</Status>} href="#/engagements/E-311" />
            <ListItem icon="draw" title="Approve the plan for phase 2" description="Nordic Bank · DORA readiness" meta="Today" trailing={<Status level="medium">At risk</Status>} href="#/engagements/E-318" />
          </List>
        </Section>
        <Grid tile="sm">
          <Stat label="My engagements" value="4" description="2 end in January"><Sparkline summary="Between 2 and 5 engagements in the last eight weeks" values={[2, 3, 3, 5, 5, 4, 4, 4]} /></Stat>
          <Stat label="Open findings" value="17" delta="−5 this week" trend="down" accent><Sparkline summary="Open findings fell from 31 to 17 in eight weeks" values={[26, 28, 31, 30, 27, 24, 22, 17]} /></Stat>
          <Stat label="Time left in Q4" value="38 h" description="Of 460 planned"><Sparkline summary="Time left fell evenly from 460 to 38 hours over the quarter" values={[460, 398, 341, 290, 226, 160, 101, 38]} /></Stat>
        </Grid>
        <Section title="My engagements">
          <List label="My engagements">{engagements.filter((e) => e.lead === "Anna Lindqvist" && e.stage !== "Done").concat(engagements[4]).map((e) => <ListItem key={e.id} title={e.title} description={e.client} meta={e.due} trailing={<Status level={e.level}>{e.health}</Status>} href={`#/engagements/${e.id}`} />)}</List>
        </Section>
      </Columns>
    </Page>
  );
}

/* ---------- Work in stages, or as a list ---------- */
function Work() {
  const [rows, setRows] = React.useState(engagements);
  const [view, setView] = React.useState("board");
  const items: BoardItem[] = rows.map((e) => ({ id: e.id, column: e.stage, title: e.title, description: e.client, meta: e.due, href: `#/engagements/${e.id}`, trailing: <Avatar name={e.lead} size="sm" /> }));
  return (
    <Page title="Work" actions={<ToggleGroup aria-label="View" value={[view]} onValueChange={(v) => { if (v[0]) setView(v[0]); }}><ToggleGroupItem value="board" icon="view_kanban">Board</ToggleGroupItem><ToggleGroupItem value="list" icon="list">List</ToggleGroupItem></ToggleGroup>}>
      {view === "board"
        ? <Board label="Work by stage" columns={stages.map((s) => ({ id: s, label: s }))} items={items}
            onMove={(id, column) => { const before = rows; setRows(rows.map((r) => (r.id === id ? { ...r, stage: column } : r))); toast.add({ title: `Moved to ${column}`, actionProps: { children: "Undo", onClick: () => setRows(before) } }); }} />
        : stages.map((s) => <Section key={s} title={s}><List label={s}>{rows.filter((r) => r.stage === s).map((e) => <ListItem key={e.id} title={e.title} description={e.client} meta={e.due} href={`#/engagements/${e.id}`} />)}</List></Section>)}
    </Page>
  );
}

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
    <Page title="Engagements" actions={<><Button variant="ghost" icon="download" onClick={say("List exported")}>Export</Button><Button variant="secondary" icon="bookmark_add" onClick={say("View saved")}>Save view</Button></>}>
      <Tabs value={tab} onValueChange={(v) => setTab(v as string)}>
        <TabsList aria-label="Saved views"><TabsTrigger value="all">All</TabsTrigger><TabsTrigger value="mine">Mine</TabsTrigger><TabsTrigger value="attention">Needs attention</TabsTrigger></TabsList>
        {["all", "mine", "attention"].map((v) => <TabsContent key={v} value={v}>
          {v === "attention" && <Stack direction="row" gap="xs">{health.map((h) => <Tag key={h} onRemove={() => setHealth(health.filter((x) => x !== h))}>{h}</Tag>)}</Stack>}
          <DataTable data={shown} columns={columns} getRowId={(e) => e.id} getRowHref={(e) => `#/engagements/${e.id}`} caption="12 engagements" searchPlaceholder="Search engagements" selectable pageSize={12}
            selectionActions={() => <><Button size="sm" variant="secondary" onClick={say("Lead changed")}>Change lead</Button><Button size="sm" variant="secondary" onClick={say("Archived")}>Archive</Button></>} />
        </TabsContent>)}
      </Tabs>
    </Page>
  );
}

/* ---------- One record ---------- */
function Record({ item }: { item: Engagement }) {
  const [open, setOpen] = React.useState(true);
  return (
    <Page breadcrumb={[{ label: "Engagements", href: "#/engagements" }, { label: item.title }]} title={item.title} description={`${item.client} · ${item.id}`}
      actions={<><Status level={item.level} pill>{item.health}</Status><Button variant="secondary" icon="edit">Edit</Button>
        <DropdownMenu><DropdownMenuTrigger render={<Button variant="ghost" icon="more_horiz" aria-label="More actions" />} /><DropdownMenuContent align="end"><DropdownMenuItem icon="content_copy">Duplicate</DropdownMenuItem><DropdownMenuItem icon="archive">Archive</DropdownMenuItem></DropdownMenuContent></DropdownMenu></>}>
      <Columns side={<>
        <Section title="Details"><Facts items={[{ label: "Client", value: item.client }, { label: "Lead", value: item.lead }, { label: "Stage", value: item.stage }, { label: "Due", value: item.due }, { label: "Team", value: <AvatarGroup><Avatar size="sm" name="Anna Lindqvist" /><Avatar size="sm" name="Erik Hansen" /><Avatar size="sm" name="Sofia Berg" /></AvatarGroup> }]} /></Section>
        <Section title="Hours"><Meter label="Used" value={item.hours} max={460} format={{ style: "unit", unit: "hour" }} /></Section></>}>
        {open && <Alert tone="warning" title="Approve the plan for phase 2" actions={<Button size="sm" onClick={() => { setOpen(false); toast.add({ title: "Plan approved", type: "success", actionProps: { children: "Undo", onClick: () => setOpen(true) } }); }}>Approve</Button>}>Erik asks for 48 more hours. The client has agreed.</Alert>}
        <Tabs defaultValue="activity"><TabsList aria-label="Engagement"><TabsTrigger value="activity">Activity</TabsTrigger><TabsTrigger value="findings">Findings (3)</TabsTrigger><TabsTrigger value="documents">Documents</TabsTrigger></TabsList>
          <TabsContent value="activity"><Section title="Activity">
            <Timeline label="Activity">
              <TimelineItem leading={<Avatar size="sm" name="Erik Hansen" />} title="Erik Hansen asked for approval" meta="Today, 08:51">Phase 2 needs 48 hours more, because the outsourcing register came in late.</TimelineItem>
              <TimelineItem icon="swap_horiz" title="Health changed to At risk" meta="12 / 21">The gap analysis is four days behind the plan.</TimelineItem>
              <TimelineItem icon="upload" title="4 documents came in from the client" meta="12 / 19" />
              <TimelineItem leading={<Avatar size="sm" name="Sofia Berg" />} title="Sofia Berg added 3 findings" meta="12 / 17" />
              <TimelineItem icon="flag" title="The engagement started" meta="11 / 02" />
            </Timeline></Section></TabsContent>
          <TabsContent value="findings"><Section title="Findings"><List label="Findings"><ListItem title="No tested exit plan for the cloud provider" description="ICT third-party risk" trailing={<Status level="high">High</Status>} href="#/engagements/E-318" /><ListItem title="Incident classification takes too long" description="Incident reporting" trailing={<Status level="medium">Medium</Status>} href="#/engagements/E-318" /><ListItem title="Register lacks two subcontractors" description="Register of information" trailing={<Status level="low">Low</Status>} href="#/engagements/E-318" /></List></Section></TabsContent>
          <TabsContent value="documents"><Empty icon="description" title="No documents yet" description="Add the first one, or ask the client for it." actions={<Button variant="secondary" icon="upload">Add documents</Button>} /></TabsContent>
        </Tabs>
      </Columns>
    </Page>
  );
}

/* ---------- A task in steps ---------- */
const steps = [{ label: "Client" }, { label: "Scope" }, { label: "Documents" }, { label: "Review" }];
function New() {
  const [step, setStep] = React.useState(Number(window.location.hash.split("/")[2] ?? 1));
  const [files, setFiles] = React.useState<UploadedFile[]>([{ id: "1", name: "Register of information 2026.xlsx", description: "1.8 MB" }, { id: "2", name: "ICT risk framework, board version.pdf", progress: 64 }, { id: "3", name: "Incident log.zip", error: "This file type is not accepted. Add a PDF, Word or Excel file." }]);
  return (
    <Page title="New engagement" width="narrow">
      <Steps label="New engagement" items={steps} step={step} onStepChange={setStep} />
      <Form onSubmit={(e) => { e.preventDefault(); if (step < 4) setStep(step + 1); else { toast.add({ title: "Engagement created", type: "success" }); go("work"); } }}>
        <Stack>
          {step === 1 && <><Field label="Client"><Input defaultValue="Nordic Bank" /></Field><Field label="Contact at the client"><Input placeholder="Name" /></Field></>}
          {step === 2 && <><Field label="Name"><Input defaultValue="DORA readiness" /></Field><Grid><Field label="Lead"><Select items={{ a: "Anna Lindqvist", e: "Erik Hansen" }} defaultValue="a"><SelectTrigger /><SelectContent><SelectItem value="a">Anna Lindqvist</SelectItem><SelectItem value="e">Erik Hansen</SelectItem></SelectContent></Select></Field><Field label="Due"><DatePicker /></Field></Grid><Field label="Scope" optional><Textarea /></Field></>}
          {step === 3 && <Section title="Documents from the client" description="The team can read them as soon as they are here."><FileUpload label="Choose files or drop them here" description="PDF, Word or Excel, up to 50 MB each" multiple files={files} onRemove={(id) => setFiles(files.filter((f) => f.id !== id))} onFilesAdd={(add) => setFiles([...files, ...add.map((f) => ({ id: f.name, name: f.name, description: `${Math.ceil(f.size / 1024)} kB` }))])} /></Section>}
          {step === 4 && <Section title="Check before you create it"><Facts items={[{ label: "Client", value: "Nordic Bank" }, { label: "Name", value: "DORA readiness" }, { label: "Lead", value: "Anna Lindqvist" }, { label: "Documents", value: "2 files" }]} /></Section>}
          <ActionBar><Button variant="secondary" onClick={() => (step > 1 ? setStep(step - 1) : go("work"))}>{step > 1 ? "Back" : "Cancel"}</Button><Button type="submit">{step < 4 ? "Continue" : "Create"}</Button></ActionBar>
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
        : <><Section title="By email"><List label="By email"><ListItem title="Something waits for my decision" actions={<Switch aria-label="Something waits for my decision" defaultChecked />} /><ListItem title="A client replies" actions={<Switch aria-label="A client replies" defaultChecked />} /><ListItem title="Weekly summary" description="Every Monday morning" actions={<Switch aria-label="Weekly summary" />} /></List></Section><Text>Changes are saved at once.</Text></>}
      </Page>} />
  );
}

/* ---------- Assistant ---------- */
const askAloud = pretendRecorder("Which of them can we still finish on time if Erik gets help for two weeks?");

const finding = `Three of the 14 contracts have **no exit plan**. DORA asks for one where the service supports a critical function, and that is the case for two of them.

| Contract | Supplier | Critical | Renewal |
| --- | --- | --- | --- |
| Cloud hosting | Norrsken Drift | Yes | 2027 / 03 / 31 |
| Payment messages | Baltic Switch | Yes | 2027 / 06 / 30 |
| Archive | Papperslösa | No | 2028 / 01 / 31 |

### What I suggest

1. Start with **Cloud hosting**. It can be ended until 2027 / 01 / 31, so there is still time to ask for changes.
2. Use the wording from [the template for exit plans](#/engagements/E-318), clause \`12.4\`.
3. Leave the archive until the next review.

### How a contract gets its exit plan

\`\`\`mermaid
flowchart TD
  A([Contract expires]) --> B{Critical function?}
  B -->|Yes| C{Exit plan in place?}
  B -->|No| D[Renew as before]
  C -->|Yes| E[Check clause 12.4]
  C -->|No| F[Draft an exit plan]
  E --> G[Review with the client]
  F --> G
  G --> H([Sign])
  D --> H
\`\`\``;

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

/** The steps of the first answer, as the app got them from its agent. */
function StepsTaken() {
  return (
    <Timeline label="Steps">
      <TimelineItem state="done" icon="search" title="Searched the client’s documents" meta="0:04" details={<><CodeBlock title="Asked for" code={search} /><CodeBlock title="Found" lines={6} code={hits} /></>}>14 contracts in 3 folders</TimelineItem>
      <TimelineItem state="failed" title="Opened the old archive" meta="0:10" details={<CodeBlock code="503 The archive is closed for maintenance until 12:00." />}>The archive did not answer. Two contracts from 2019 are not in this answer.</TimelineItem>
      <TimelineItem state="done" icon="description" title="Read 14 contracts" meta="0:41">212 pages</TimelineItem>
      <TimelineItem state="done" icon="edit" title="Drafted a new clause 12.4" meta="0:12" details={<FileDiff diff={clause} titleAs="h2" />} />
    </Timeline>
  );
}

/** Something the assistant wants to do, which the person decides. What they write is a message about it and not a yes, so the question stays open. */
const sendOptions = [{ value: "send", label: "Send it" }, { value: "no", label: "Don’t send" }];
function SendQuestion({ sent, onAnswer }: { sent?: boolean; onAnswer: (answer: QuestionAnswer) => Promise<void> }) {
  return (
    <Question icon="mail" title="Send the draft to Lars Holm at Nordic Bank?" options={sendOptions} hideOwnWords onAnswer={onAnswer} description="It leaves Advisense. Nothing is sent until you have answered." answer={sent === undefined ? undefined : sent ? "Sent by Anna Lindqvist, 10:09" : "Not sent"} declined={sent === false}>
      <Facts items={[{ label: "To", value: "lars.holm@nordicbank.example" }, { label: "Subject", value: "Exit plan for cloud hosting" }]} />
      <Attachment name="Exit-plan-cloud.docx" description="24 kB" />
    </Question>
  );
}

const ways = [
  { value: "sofia", label: "Bring in Sofia Berg", description: "Free from 2027 / 01 / 11. Both can be done on time.", accent: true },
  { value: "date", label: "Ask Nordic Bank for a new date", description: "Two weeks more. I write the message, you send it." },
  { value: "scope", label: "Leave out the archive", description: "Saves about 20 hours. It has to be done before the summer." },
];
/** Something only the person knows, with ways to go on. The message box is the last of them: something else, in their own words. */
function WayQuestion({ answer, onAnswer }: { answer?: string; onAnswer: (answer: string) => void }) {
  return <Question title="How do you want to go on?" options={ways} answer={answer} onAnswer={({ values: [value], text }) => onAnswer(text || ways.find((w) => w.value === value)!.label)} />;
}

const jobs = [["search", "Searching the reported hours", "Searched the reported hours"], ["groups", "Checking who is free in January", "Checked who is free in January"], ["calculate", "Working out the new dates", "Worked out the new dates"]];
const reply = `**Two of the four** can still be done on time if Erik gets help for two weeks:

- **DORA readiness**, due 2027 / 01 / 29. Sofia Berg is free from 2027 / 01 / 11.
- **Model validation**, due 2027 / 02 / 12.

The other two are late for reasons that more people don’t change:

\`\`\`mermaid
flowchart LR
  subgraph bank [Waits for Nordic Bank]
    A[Access to the archive] --> B[Data protection]
  end
  B -.->|same people| C[Outsourcing register]
  D[New supplier list] --> C
\`\`\``;

const look = { jobs, over: "Looked at hours, people and dates", text: reply };
/** A question beside the open one: a short answer, and nothing new to decide. */
const aside = { jobs: [["description", "Reading the new clause", "Read the new clause"]], over: "Read the new clause", text: "Yes. The clause gives **180 days** and asks for all data in an open format. The draft is as it was, and has not been sent." };

/** A turn as it comes from an agent: its steps, then the answer word by word, and it can be stopped. */
function Turn({ work: { jobs, over: summary, text }, onEnd, stopped, children }: { work: typeof look; onEnd: () => void; stopped: boolean; children?: React.ReactNode }) {
  const [at, setAt] = React.useState(0);
  const [since] = React.useState(() => new Date());
  const words = text.split(/(?<= )/);
  const step = Math.floor(at / 25), written = Math.max(0, at - jobs.length * 25), over = written >= words.length;
  React.useEffect(() => {
    if (stopped) return;
    if (over) { onEnd(); return; }
    const timer = setTimeout(() => setAt(at + 1), 60);
    return () => clearTimeout(timer);
  }, [at, over, stopped, onEnd]);
  const working = step < jobs.length;
  return (
    <>
      <Message title="Assistant" busy={!working && !over && !stopped} meta={over ? "Now" : undefined} actions={over && <CopyButton value={text} label="Copy the answer" />}>
        <Activity state={!working ? "done" : stopped ? "stopped" : "running"} label={!working ? summary : stopped ? "You stopped the work" : jobs[step][1]} since={since} seconds={working ? undefined : 5}>
          <Timeline label="Steps">{jobs.slice(0, step + 1).map(([icon, now, done], i) => <TimelineItem key={icon} icon={icon} state={i < step ? "done" : stopped ? "stopped" : "running"} title={i < step ? done : now} />)}</Timeline>
        </Activity>
        {written > 0 && <Markdown text={words.slice(0, written).join("")} busy={!over && !stopped} titleAs="h2" />}
      </Message>
      {over && children}
    </>
  );
}

function Assistant() {
  const [asked, setAsked] = React.useState<{ text: string; file?: string; stopped?: boolean; aside?: boolean; way?: string }[]>([]);
  const [sent, setSent] = React.useState<boolean>();
  const [busy, setBusy] = React.useState(false);
  const [file, setFile] = React.useState<string>();
  const end = React.useCallback(() => setBusy(false), []);
  /* Words are not a yes: a question about the draft gets its answer, and the draft still waits. */
  const decide = ({ values: [value] }: QuestionAnswer) => new Promise<void>((done) => setTimeout(() => { setSent(value === "send"); done(); }, 900));
  const ask = (text: string) => { setAsked([...asked.map((a, i) => (busy && i === asked.length - 1 ? { ...a, stopped: true } : a)), { text, file, aside: sent === undefined }]); setFile(undefined); setBusy(true); };
  return (
    <Page title="Assistant" width="narrow">
      <Separator label="Today" />
      <Message own title="Anna Lindqvist" meta="10:04" attachments={<Attachment name="Outsourcing-register.xlsx" description="48 kB" icon="table" />}>Which contracts in the register have no exit plan? Draft one for the most urgent.</Message>
      <Message title="Assistant" meta="10:06" actions={<><CopyButton value={finding} label="Copy the answer" /><Button variant="ghost" size="sm" icon="thumb_up" aria-label="Good answer" /><Button variant="ghost" size="sm" icon="thumb_down" aria-label="Bad answer" /><Button variant="ghost" size="sm" icon="refresh" aria-label="Answer again" /></>}>
        <Activity state="done" label="Read 14 contracts and drafted a clause" seconds={67}><StepsTaken /></Activity>
        <Markdown text={finding} />
      </Message>
      <SendQuestion sent={sent} onAnswer={decide} />
      {asked.map((a, i) => (
        <React.Fragment key={i}>
          <Message own title="Anna Lindqvist" meta="Now" attachments={a.file && <Attachment name={a.file} />}>{a.text}</Message>
          <Turn work={a.aside ? aside : look} onEnd={end} stopped={!!a.stopped}>
            {!a.aside && <WayQuestion answer={a.way ?? asked[i + 1]?.text} onAnswer={(way) => setAsked((all) => all.map((one, at) => (at === i ? { ...one, way } : one)))} />}
          </Turn>
        </React.Fragment>
      ))}
      <MessageBar label="Ask the assistant" onSend={ask} actions={<Button variant="ghost" icon="attach_file" aria-label="Attach a file" onClick={() => setFile("Hours-december.xlsx")} />} actionsAfter={<Dictation {...askAloud} />}
        attachments={file && <Attachment name={file} description="31 kB" icon="table" onRemove={() => setFile(undefined)} />}
        onStop={busy ? () => { setAsked(asked.map((a, i) => (i === asked.length - 1 ? { ...a, stopped: true } : a))); setBusy(false); } : undefined} />
    </Page>
  );
}

/* ---------- An agent at work ---------- */
const plan = [
  { title: "Find the contracts", now: "Searching the client’s documents", about: "outsourcing, supplier, SLA", result: "14 contracts in 3 folders" },
  { title: "Read the contracts", now: "Reading 14 contracts", about: "Contract-cloud-hosting-2026.pdf", result: "212 pages" },
  { title: "Compare with the DORA requirements", now: "Comparing with the DORA requirements", about: "Article 28, exit strategies", result: "3 contracts have no exit plan" },
  { title: "Write the findings", now: "Writing 3 findings", about: "Draft for Anna Lindqvist", result: "3 findings to review" },
];
function Run() {
  const [step, setStep] = React.useState(1);
  const [stopped, setStopped] = React.useState(false);
  const [since, setSince] = React.useState(() => new Date(Date.now() - 74e3));
  const over = step >= plan.length;
  const working = !over && !stopped;
  React.useEffect(() => {
    if (!working) return;
    const timer = setTimeout(() => setStep(step + 1), 6000);
    return () => clearTimeout(timer);
  }, [step, working]);
  const again = () => { setStep(0); setStopped(false); setSince(new Date()); };
  const stateOf = (i: number): TimelineState => (i < step ? "done" : i > step ? "waiting" : stopped ? "waiting" : "running");
  return (
    <Page title="Check the outsourcing register" description="Nordic Bank · asked by Anna Lindqvist" actions={<Button variant="secondary" size="sm" icon="arrow_back" onClick={() => go("assistant")}>Assistant</Button>}>
      <Columns side={<Section title="Other agents">
        <List label="Other agents">
          <ListItem title="Weekly status report" description="Collecting reported hours" trailing={<Status level="info" busy>Running</Status>} />
          <ListItem title="Sanctions list update" description="Waits for Sofia Berg’s approval" trailing={<Status level="medium">Needs you</Status>} />
          <ListItem title="Minutes from Tuesday" description="Sent to 6 people" trailing={<Status level="low">Done</Status>} />
        </List>
      </Section>}>
        <Section title="Now">
          {working ? <Activity label={plan[step].now} description={plan[step].about} since={since} actions={<Button size="sm" variant="secondary" icon="stop" onClick={() => setStopped(true)}>Stop</Button>} />
            : <Alert tone={over ? "success" : "info"} title={over ? "The check is done" : "You stopped the check"} actions={<Button size="sm" variant="secondary" onClick={again}>Run again</Button>}>{over ? "3 findings wait for your review." : "What was found so far is kept."}</Alert>}
        </Section>
        <Section title="Steps">
          <Timeline>
            {plan.map((p, i) => <TimelineItem key={p.title} state={stateOf(i)} title={p.title}>{i < step ? p.result : i === step && stopped ? "Stopped before it was finished" : undefined}</TimelineItem>)}
          </Timeline>
        </Section>
        {over
          ? <Section title="What was found">
            <NodeGraph summary="Three of 14 contracts have no exit plan, and two of those support a critical function" nodes={[
              { id: "all", label: "14 contracts", kind: "store" }, { id: "plan", label: "Exit plan in place?", kind: "decision" }, { id: "ok", label: "Meets the requirements", description: "11 contracts" },
              { id: "critical", label: "Critical function?", kind: "decision" }, { id: "late", label: "Needs an exit plan now", description: "Cloud hosting, Payment messages" }, { id: "later", label: "At the next review", description: "Archive" },
            ]} links={[{ from: "all", to: "plan" }, { from: "plan", to: "ok", label: "Yes" }, { from: "plan", to: "critical", label: "No" }, { from: "critical", to: "late", label: "Yes" }, { from: "critical", to: "later", label: "No" }]} />
          </Section>
          : <Section title="How the work fits together">
            <NodeGraph summary="The contracts and the DORA requirements are compared, and the findings come from that" groups={[{ id: "in", label: "What it reads" }]} nodes={[
              { id: "folder", label: "Nordic Bank’s folder", kind: "store", group: "in" }, { id: "dora", label: "DORA, article 28", kind: "store", group: "in" },
              ...plan.map((p, i) => ({ id: String(i), label: p.title, state: stateOf(i), ...(i < step && { description: p.result }) })), { id: "review", label: "Review by Anna Lindqvist", kind: "end" },
            ]} links={[{ from: "folder", to: "0" }, { from: "0", to: "1" }, { from: "1", to: "2" }, { from: "dora", to: "2" }, { from: "2", to: "3" }, { from: "3", to: "review" }]} />
          </Section>}
      </Columns>
    </Page>
  );
}

/* ---------- When something is missing ---------- */
function States() {
  return (
    <Page title="When something is missing"><Grid tile="lg">
      <Section title="Nothing yet"><Empty icon="work" title="No engagements yet" description="They show here as soon as you are added to one." actions={<Button icon="add">New engagement</Button>} /></Section>
      <Section title="On its way"><Stack gap="sm"><Skeleton width="50%" /><Skeleton /><Skeleton /><Skeleton width="70%" /><Progress label="Building the report" value={42} /></Stack></Section>
      <Section title="No access"><Empty icon="lock" title="You can’t open this engagement" description="Anna Lindqvist leads it and can give you access." actions={<Button variant="secondary">Ask for access</Button>} /></Section>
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
  const [search, setSearch] = React.useState(false);
  const at = (v: string) => view === v;
  const [client, setClient] = React.useState("all");
  if (at("signin")) return <SignIn />;
  const navigation: SideNavSection[] = [
    { items: [
      { label: "Today", href: "#/today", icon: "today", current: at("today") || view === "" }, { label: "Work", href: "#/work", icon: "view_kanban", current: at("work") || at("new"), count: 2 },
      { label: "Register", href: "#/engagements", icon: "work", current: at("engagements") }, { label: "Assistant", href: "#/assistant", icon: "auto_awesome", current: at("assistant") }, { label: "Settings", href: "#/settings/look", icon: "settings", current: at("settings") },
    ] },
  ];
  const item = engagements.find((e) => e.id === sub);
  return (
    <AppShell title={client === "all" ? "All clients" : client} homeHref="#/today" navigation={navigation} primaryAction={at("new") || at("settings") || at("assistant") || at("states") || item ? undefined : { label: "New engagement", icon: "add", href: "#/new" }}
      titleMenu={<DropdownMenuRadioGroup value={client} onValueChange={(v) => setClient(v as string)}><DropdownMenuRadioItem value="all">All clients</DropdownMenuRadioItem>{["Nordic Bank", "Fjord Invest", "Baltic Lending"].map((c) => <DropdownMenuRadioItem key={c} value={c}>{c}</DropdownMenuRadioItem>)}</DropdownMenuRadioGroup>}
      actions={<>{labButton}<Button variant="ghost" icon="search" aria-label="Search" onClick={() => setSearch(true)} />
        <DropdownMenu><DropdownMenuTrigger render={<Avatar name="Anna Lindqvist" size="sm" />} /><DropdownMenuContent align="end"><DropdownMenuGroup label="Anna Lindqvist"><DropdownMenuItem icon="settings" onClick={() => go("settings/look")}>Settings</DropdownMenuItem><DropdownMenuItem icon="help">Help</DropdownMenuItem></DropdownMenuGroup><DropdownMenuSeparator /><DropdownMenuItem icon="logout" onClick={() => go("signin")}>Sign out</DropdownMenuItem></DropdownMenuContent></DropdownMenu></>}>
      {at("work") ? <Work /> : at("engagements") ? (item ? <Record key={item.id} item={item} /> : <Register />) : at("new") ? <New /> : at("settings") ? <Settings area={sub} /> : at("assistant") ? (sub === "run" ? <Run /> : <Assistant />) : at("states") ? <States /> : <Today />}
      <CommandDialog open={search} onOpenChange={setSearch} placeholder="Search engagements and pages…" groups={[{ label: "Engagements", items: engagements.slice(0, 5).map((e) => ({ value: e.id, label: `${e.title}, ${e.client}`, icon: "work", onClick: () => go(`engagements/${e.id}`) })) }, { label: "Do", items: [{ value: "new", label: "New engagement", icon: "add", onClick: () => go("new") }] }]} />
      <Toaster />
    </AppShell>
  );
}
const fill = pretendFill({ Client: "Fjord Invest", "Contact at the client": "Ingrid Solberg", Name: "AML model validation", Lead: "e", Due: "2027-02-12", Scope: "Validate the transaction monitoring model, and report to the board in March." });
const voice = pretendVoice("AML model validation for Fjord Invest, Erik leads it, due 12 February.");
createRoot(document.getElementById("root")!).render(<AdvisenseProvider onFill={fill} createRecorder={voice}><App /></AdvisenseProvider>);
