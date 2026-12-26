/**
 * Demo: "Risk workspace", an application built only from @advisense/ui. Agents test, read and write; the person gives them
 * work, reviews it and decides (demo/work.tsx). The pages show the results and still let one do it by hand. It has no CSS, no inline styles and no
 * breakpoints of its own: every change between phone, foldable, tablet and desktop comes from the library.
 * Routes live in the URL hash so each view can be opened directly: #/overview, #/risks, #/risks/R-104, #/new …
 */
import * as React from "react";
import { createRoot } from "react-dom/client";
import {
  AdvisenseProvider,
  AppShell, Page, Section, Columns, Toolbar, Grid, Stack, SplitView, List, ListItem, ActionBar,
  Button, ButtonGroup, Tile, Stat, Sparkline, Chart, Matrix, Alert, Status, Avatar, Meta, Empty, Text,
  Tabs, TabsList, TabsTrigger, TabsContent, Table, Card,
  Form, Field, Input, InputGroup, InputGroupAddon, InputGroupInput, Combobox, ComboboxChips, ComboboxContent, ComboboxItem, DateRangePicker, Textarea, Select, SelectTrigger, SelectContent, SelectItem, RadioGroup, Radio, DatePicker, Switch, Checkbox, CheckboxGroup, Fieldset,
  Popover, PopoverTrigger, PopoverContent, PopoverTitle,
  DataTable, DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, Facts, Entry, Markdown, Question, MessageBar, Toaster, toast,
  AlertDialog, AlertDialogContent, AlertDialogTitle, AlertDialogDescription, AlertDialogCancel, AlertDialogAction, DialogHeader, DialogFooter,
  type StatusLevel, type SideNavSection, type DateRange, type DataTableColumn,
} from "@advisense/ui";
import { pretendFill, pretendVoice } from "./filler";
import { HOME, ourApps } from "./apps";
import { labButton } from "./lab-button";
import { Feedback, Kept, saidBefore } from "./feedback";
import { Give, WorkProvider, useAsk, WorkRows, WorkView, useDesk, waits, works, type Work } from "./work";

/* ---------- Data ---------- */

interface Risk {
  id: string; title: string; area: string; owner: string; level: StatusLevel; due: string;
  summary: string; likelihood: string; impact: string; controls: string[];
}
const risks: Risk[] = [
  { id: "R-104", title: "Sanctions screening gaps in correspondent banking", area: "AML", owner: "Anna Lindqvist", level: "critical", due: "2027 / 01 / 15",
    summary: "Payments routed through two correspondent banks are screened against an outdated list. Alerts are reviewed manually, with a backlog of 9 days.", likelihood: "Likely", impact: "Severe", controls: ["C-12", "C-31"] },
  { id: "R-097", title: "Third-party cloud concentration", area: "Operational risk", owner: "Erik Hansen", level: "high", due: "2027 / 02 / 01",
    summary: "Core banking and the data warehouse run with one cloud provider in one region. No tested exit plan exists.", likelihood: "Possible", impact: "Severe", controls: ["C-08"] },
  { id: "R-088", title: "Privileged access not reviewed quarterly", area: "Cyber security", owner: "Sofia Berg", level: "medium", due: "2027 / 01 / 31",
    summary: "Access reviews for 14 admin accounts were last completed in Q2.", likelihood: "Possible", impact: "Major", controls: ["C-04", "C-05"] },
  { id: "R-081", title: "Model risk: credit scoring drift", area: "Model risk", owner: "Jonas Nyberg", level: "medium", due: "2027 / 03 / 10",
    summary: "Population stability index above threshold for two quarters in the SME portfolio.", likelihood: "Likely", impact: "Moderate", controls: ["C-19"] },
  { id: "R-076", title: "DORA incident reporting timelines", area: "Regulatory", owner: "Anna Lindqvist", level: "medium", due: "2027 / 01 / 17",
    summary: "Classification of major ICT incidents takes longer than the 4-hour initial notification window.", likelihood: "Possible", impact: "Major", controls: ["C-22"] },
  { id: "R-069", title: "Key person dependency in treasury", area: "Operational risk", owner: "Erik Hansen", level: "low", due: "2027 / 04 / 01",
    summary: "Two people can run the end-of-day liquidity process.", likelihood: "Unlikely", impact: "Moderate", controls: [] },
  { id: "R-061", title: "Customer due diligence refresh backlog", area: "AML", owner: "Maja Ek", level: "low", due: "2027 / 02 / 20",
    summary: "312 high-risk customers are past their periodic review date.", likelihood: "Possible", impact: "Limited", controls: ["C-12"] },
  { id: "R-055", title: "Vendor contracts missing audit rights", area: "Third party", owner: "Sofia Berg", level: "info", due: "2027 / 03 / 01",
    summary: "Being assessed. 9 of 41 critical vendor contracts reviewed so far.", likelihood: "—", impact: "—", controls: [] },
];
const controls = [
  { id: "C-04", name: "Quarterly privileged access review", owner: "Sofia Berg", tested: "2026 / 06 / 30", result: "Effective" },
  { id: "C-08", name: "Cloud exit plan test", owner: "Erik Hansen", tested: "—", result: "Not tested" },
  { id: "C-12", name: "Sanctions list update", owner: "Anna Lindqvist", tested: "2026 / 11 / 02", result: "Deficient" },
  { id: "C-19", name: "Model monitoring", owner: "Jonas Nyberg", tested: "2026 / 10 / 15", result: "Effective" },
  { id: "C-22", name: "Incident classification", owner: "Anna Lindqvist", tested: "2026 / 09 / 01", result: "Partly effective" },
];
const byArea = [
  { area: "AML", find: "AML", critical: 1, high: 0, medium: 0, low: 1 },
  { area: "Op risk", find: "Operational risk", critical: 0, high: 1, medium: 0, low: 1 },
  { area: "Cyber", find: "Cyber security", critical: 0, high: 0, medium: 1, low: 0 },
  { area: "Model", find: "Model risk", critical: 0, high: 0, medium: 1, low: 0 },
  { area: "Regulatory", find: "Regulatory", critical: 0, high: 0, medium: 1, low: 0 },
];

/* ---------- Routing (hash) ---------- */

function useRoute() {
  const read = () => window.location.hash.replace(/^#\/?/, "") || "overview";
  const [route, setRoute] = React.useState(read);
  React.useEffect(() => {
    let view = read().split("/")[0];
    /* A new view starts at its top. Within a view (a risk and back), SplitView looks after the scroll position. */
    const on = () => { const next = read(); setRoute(next); if (next.split("/")[0] !== view) window.scrollTo(0, 0); view = next.split("/")[0]; };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return route.split("/");
}
const go = (path: string) => { window.location.hash = `/${path}`; };

/** What the demo's actions do instead of a real back end: say what would have happened. */
const say = (title: string, description?: string) => () => { toast.add({ title, description, type: "success" }); };

/** Stands in for the time a server takes. */
const server = () => new Promise<void>((done) => setTimeout(done, 1200));

/* ---------- The work: what agents do here, and what waits for the person ---------- */

const on = (id: string): Work["about"] => ({ id, label: `${id} ${risks.find((r) => r.id === id)!.title}`, href: `#/risks/${id}` });
const work: Work[] = [
  {
    id: "W-21", title: "Screen the payments again with today’s list", about: on("R-104"), agent: "Control tester", stage: "asking", given: "06:10", from: "Every night", needs: "Decide today", level: "critical",
    task: "Test the key controls. If one fails, tell me what it means and what we can do at once.",
    steps: [{ title: "Tested 5 controls", now: "Testing 5 controls", result: "C-12, Sanctions list update, failed: the list is 14 days old" }, { title: "Looked for what was missed", now: "Comparing the lists", result: "61 new names. 3 payments may match" }], at: 2, since: 0, over: "Tested 5 controls and found 1 that failed", seconds: 384,
    result: <><Markdown titleAs="h2" text="**The sanctions list is 14 days old, and three payments may have gone to people who are on the new one.** I can load today’s list and screen the 8,214 payments since then again. It takes about 20 minutes and stops nothing." /><Facts items={[{ label: "List", before: "2026 / 12 / 07", value: "2026 / 12 / 21" }, { label: "Payments", value: "8,214 are screened again" }, { label: "Not checked", value: "Why the update stopped. The supplier has not answered" }]} /></>,
    question: { title: "Load the new list and screen again?", description: "The three possible matches go to Maja Ek for review.", options: [{ value: "no", label: "Not now" }, { value: "yes", label: "Load and screen", accent: true }], no: "no", answers: { yes: "Started by Anna Lindqvist", no: "Put off by Anna Lindqvist" } }, talk: [],
  },
  {
    id: "W-22", title: "Cloud concentration should be rated critical", about: on("R-097"), agent: "Risk analyst", stage: "asking", given: "Yesterday, 15:32", from: "After a change", needs: "Rating", level: "high",
    task: "When something changes in what we depend on, check if the rating still holds.",
    steps: [{ title: "Read the new contract", now: "Reading the new contract", result: "The payment platform moves to the same provider in March" }, { title: "Rated the risk again", now: "Rating the risk", result: "Likelihood goes from Possible to Likely" }], at: 2, since: 0, over: "Read the new contract and rated the risk again", seconds: 73,
    result: <><Markdown titleAs="h2" text="From March the **payment platform runs with the same provider** as core banking and the data warehouse. One failure there would then stop all three." /><Facts items={[{ label: "Rating", before: <Status level="high" />, value: <Status level="critical" /> }, { label: "Likelihood", before: "Possible", value: "Likely" }, { label: "Impact", value: "Severe, as before" }, { label: "Built on", value: "The contract of 2026 / 12 / 18, clause 3.2" }]} /></>,
    question: { title: "Change the rating to Critical?", description: "Erik Hansen owns the risk and is told.", options: [{ value: "no", label: "Leave it at High" }, { value: "yes", label: "Change it" }], no: "no", answers: { yes: "Changed to Critical by Anna Lindqvist", no: "Left at High by Anna Lindqvist" }, undo: true }, talk: [],
  },
  {
    id: "W-23", title: "Board report for Q4", agent: "Report writer", stage: "asking", given: "Yesterday, 11:00", needs: "Read the draft", level: "medium",
    task: "Write the board report for Q4 from the register. Two pages, and start with what the board has to decide.",
    steps: [{ title: "Collected the figures", now: "Collecting the figures", result: "37 risks, 5 key controls" }, { title: "Wrote two pages", now: "Writing", result: "3 decisions first, then the figures" }], at: 2, since: 0, over: "Read 37 risks and wrote 2 pages", seconds: 141,
    result: <><Markdown titleAs="h2" text={"### What the board has to decide\n\n1. **Cloud exit plan:** pay for a test in Q1, about SEK 1.2 million.\n2. **Sanctions screening:** change supplier, or accept the risk for six months.\n3. **Admin accounts:** make the quarterly review a rule.\n\n### In short\n\nOpen risks rose from 33 to 37. Controls tested rose from 73% to 82%, and overdue actions fell from 8 to 5."} /><Facts items={[{ label: "Built on", value: "The register as it was on 2026 / 12 / 20" }, { label: "My estimate", value: "The cost of the exit test. Finance has not confirmed it" }]} /></>,
    question: { title: "Send the report to the board?", description: "Seven members get it by email. This can’t be taken back.", options: [{ value: "send", label: "Send it" }], answers: { send: "Sent to 7 members by Anna Lindqvist" } }, talk: [],
  },
  {
    id: "W-24", title: "Audit rights in 41 vendor contracts", about: on("R-055"), agent: "Contract reader", stage: "running", given: "09:12",
    task: "Go through all critical vendor contracts, and list those where we may not audit.",
    steps: [{ title: "Find the contracts", now: "Searching the archive", result: "41 contracts" }, { title: "Read the contracts", now: "Reading 41 contracts", about: "Norrsken Drift, master agreement.pdf", result: "9 have no audit rights" }, { title: "Suggest a rating", now: "Rating the risk", result: "Medium" }], at: 1, since: Date.now() - 212e3, over: "Read 41 contracts", seconds: 0, needs: "9 contracts", level: "medium",
    result: <><Markdown titleAs="h2" text="**9 of 41 contracts give us no right to audit.** Two of them are up for renewal before the summer, so those are the ones to begin with." /><Facts items={[{ label: "Rating", before: <Status level="none" />, value: <Status level="medium" /> }, { label: "Not read", value: "One contract is only on paper" }]} /></>,
    question: { title: "Save the rating and the list?", options: [{ value: "save", label: "Save them" }], answers: { save: "Saved with R-055" }, undo: true }, talk: [],
  },
];

/** The pretend agent finds the risk in what was written, or takes it for a new one, and always writes an assessment. */
const understand: React.ComponentProps<typeof WorkProvider>["understand"] = (task, given) => {
  const words = task.toLowerCase().split(/\W+/).filter((w) => w.length > 4);
  const risk = risks.find((r) => r.id === given?.id) ?? risks.find((r) => words.some((w) => r.title.toLowerCase().includes(w)));
  return {
    title: task.length > 60 ? `${task.slice(0, 57).trimEnd()}…` : task, about: risk && on(risk.id), agent: "Risk analyst", needs: "Read the draft",
    plan: [{ label: "About", value: risk ? `${risk.id} ${risk.title}` : "Something that is not in the register yet" }, { label: "You get", value: risk ? "A new assessment" : "A draft of a new risk" }, { label: "I read", value: "The register, the control tests and the incidents of this year" }, { label: "I ask you", value: "Before anything in the register changes" }],
    steps: [{ title: "Read the register", now: "Reading the register", result: risk ? `${risk.id}, rated ${risk.level}` : "Nothing like it among 37 risks" }, { title: "Look at incidents and tests", now: "Looking at incidents and tests", result: "2 incidents this year" }, { title: "Write the assessment", now: "Writing the assessment", result: "Ready to read" }],
    over: "Read the register and wrote an assessment", seconds: 0,
    result: <><Markdown titleAs="h2" text={`${risk ? risk.summary : `**${task}**`}\n\nThere were two incidents this year that point the same way.\n\n*This demo’s agent always writes an assessment, whatever you ask for.*`} /><Facts items={[{ label: "Likelihood", value: risk?.likelihood ?? "Possible" }, { label: "Impact", value: risk?.impact ?? "Major" }, { label: "Not checked", value: "What the risk owner thinks" }]} /></>,
    question: { title: risk ? "Save the assessment?" : "Add it to the register?", options: [{ value: "save", label: risk ? "Save it" : "Add it" }], answers: { save: risk ? `Saved with ${risk.id}` : "Added as R-105" }, undo: true },
  };
};
saidBefore([
  { id: 2, text: "Start with what the board has to decide", page: "Board report for Q3", to: "Report writer", when: "12 / 10", outcome: { label: "In use", level: "low" } },
  { id: 1, text: "The list of controls is slow in the morning", page: "Controls", when: "12 / 08", outcome: { label: "Fixed 12 / 15", level: "low" } },
]);
const again = [
  { title: "New risk", task: "Add a risk: the payment platform could be down for more than four hours. It is likely, and would cost about two million." },
  { title: "Prepare a meeting", task: "Prepare the risk committee on Thursday: what changed since last time, and what they have to decide." },
  { title: "Chase what is late", task: "Write to everyone with an overdue action, and ask when it will be done. Show me the messages first." },
];

/* ---------- Views ---------- */

function Overview() {
  const { all } = useDesk();
  const waiting = all.filter(waits), going = all.filter(works);
  return (
    <Page eyebrow="Nordic Bank · Q4 2026" title={<>Good morning, <em>Anna</em></>}
      description={waiting.length === 0 ? "Nothing waits for you." : `${waiting.length === 1 ? "One thing waits" : `${waiting.length} things wait`} for your decision. The board meets on 2027 / 01 / 20.`}
      actions={<><Button variant="secondary" icon="download" onClick={say("Overview exported", "overview-q4-2026.pdf is in your downloads.")}>Export</Button><Button variant="ghost" icon="share" onClick={say("Link copied", "Anyone in the workspace can open it.")}>Share</Button></>}>
      <Kept app="Risk workspace" />
      <Grid tile="lg">
        <Section title="Review and decide">{waiting.length > 0 ? <WorkRows label="Review and decide" items={waiting} /> : <Empty icon="task_alt" title="All decided" description="New work shows here when it is ready for you." />}</Section>
        {going.length > 0 && <Section title="Being worked on"><WorkRows label="Being worked on" items={going} /></Section>}
      </Grid>
      <Grid tile="sm">
        <Stat label="Open risks" value="37" delta="+4 vs Q3" trend="up" accent><Sparkline summary="Open risks rose from 29 to 37 in twelve weeks" values={[29, 31, 30, 33, 33, 32, 34, 36, 35, 35, 36, 37]} /></Stat>
        <Stat label="High" value="6" delta="+2 vs Q3" trend="up"><Sparkline summary="High risks rose from 4 to 6 in twelve weeks" values={[4, 4, 4, 5, 5, 4, 4, 5, 5, 6, 6, 6]} /></Stat>
        <Stat label="Controls tested" value="82%" delta="+9 pts" trend="up"><Sparkline summary="Controls tested rose from 41 to 82 percent in twelve weeks" values={[41, 44, 49, 52, 58, 61, 63, 68, 73, 75, 79, 82]} /></Stat>
        <Stat label="Overdue actions" value="5" delta="−3 vs Q3" trend="down"><Sparkline summary="Overdue actions fell from 11 to 5 in twelve weeks" values={[8, 9, 11, 11, 10, 8, 9, 7, 7, 6, 4, 5]} /></Stat>
      </Grid>
      <Grid tile="sm" gap="sm">
        <Tile icon="fact_check" title="Control tests" description="4 due this week" href="#/controls" />
        <Tile icon="description" title="Board report" description="Draft ready" href="#/reports" />
        <Tile icon="gavel" title="Regulatory change" description="2 new rules" href="#/reports" />
        <Tile icon="group" title="Team" description="5 people" href="#/team" />
      </Grid>
      <Grid tile="lg">
        <Section title="Open risks by area">
          <Chart type="bar" stacked summary="Open risks by area and rating" xKey="area" height={260}
            series={[{ key: "critical", label: "Critical", level: "critical" }, { key: "high", label: "High", level: "high" }, { key: "medium", label: "Medium", level: "medium" }, { key: "low", label: "Low", level: "low" }]} data={byArea}
            getRowHref={(row) => `#/risks/in/${encodeURIComponent(row.find)}`} />
        </Section>
        <Section title="Due this month">
          <List label="Due this month">
            {risks.filter((r) => r.due.startsWith("2027 / 01")).map((r) => (
              <ListItem key={r.id} title={r.title} meta={r.due} trailing={<Status level={r.level} />} href={`#/risks/${r.id}`} />
            ))}
          </List>
        </Section>
      </Grid>
    </Page>
  );
}

/* ---------- Risk map: the squares filter the list ---------- */

const likelihoods = ["Rare", "Unlikely", "Possible", "Likely", "Frequent"] as const;
const impacts = ["Minor", "Limited", "Moderate", "Major", "Severe"] as const;
/** The bank's own rule: likelihood times impact. */
const rate = (likelihood: number, impact: number) => (likelihood * impact >= 20 ? "critical" : likelihood * impact >= 15 ? "high" : likelihood * impact >= 8 ? "medium" : "low");
/** The place of a word on its scale. The risk that is still being assessed has none. */
const step = (scale: readonly string[], word: string) => scale.indexOf(word) + 1 || null;
/** A scale as rows or columns: its steps are numbered from 1. */
const steps = (scale: readonly string[]) => scale.map((label, i) => ({ value: i + 1, label, short: String(i + 1) }));
const placed = risks.map((r) => ({ ...r, likelihood: step(likelihoods, r.likelihood), impact: step(impacts, r.impact) }));

function MapView() {
  const [square, setSquare] = React.useState<{ row: number; column: number } | null>(null);
  const shown = square ? placed.filter((r) => r.likelihood === square.row && r.impact === square.column) : placed;
  return (
    <Page eyebrow="Risk register" title="Risk map">
      <Grid tile="lg">
        <Section title="Likelihood and impact" description={square ? `${shown.length} of ${placed.length} risks shown. Press the square again for all.` : "Press a square to see only its risks."}>
          <Matrix label="Risks by likelihood and impact" data={placed} getLevel={({ row, column }) => rate(row, column)}
            rows={{ key: "likelihood", label: "Likelihood", items: steps(likelihoods).reverse() }} columns={{ key: "impact", label: "Impact", items: steps(impacts) }}
            value={square} onValueChange={setSquare} />
        </Section>
        <Section title="Risks" description={square ? `${likelihoods[square.row - 1]}, ${impacts[square.column - 1].toLowerCase()} impact` : `All ${placed.length}`}
          actions={square && <Button variant="secondary" size="sm" onClick={() => setSquare(null)}>Show all</Button>}>
          <List label="Risks">
            {shown.map((r) => <ListItem key={r.id} title={r.title} description={`${r.area} · ${r.owner}`} meta={r.id} trailing={<Status level={r.level} />} href={`#/risks/${r.id}`} />)}
          </List>
        </Section>
      </Grid>
    </Page>
  );
}

function RiskDetail({ risk }: { risk: Risk }) {
  const here = useDesk().all.filter((w) => w.about?.id === risk.id);
  return (
    <Page eyebrow={`${risk.id} · ${risk.area}`} title={risk.title}
      actions={<>
        <Status level={risk.level} pill />
        <ButtonGroup label="Risk actions">
          <Button variant="secondary" size="sm" icon="edit" onClick={say(`${risk.id} is open for editing`)}>Edit</Button>
          <Button variant="secondary" size="sm" icon="content_copy" onClick={say(`${risk.id} duplicated`)}>Duplicate</Button>
          <Button variant="secondary" size="sm" icon="archive" aria-label="Archive" onClick={say(`${risk.id} archived`)} />
        </ButtonGroup>
      </>}>
      {here.length > 0 && <Section title="Work on this risk"><WorkRows label="Work on this risk" items={here} /></Section>}
      <Tabs defaultValue="details">
        <TabsList aria-label="Risk">
          <TabsTrigger value="details">Details</TabsTrigger>
          <TabsTrigger value="controls">Controls ({risk.controls.length})</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>
        <TabsContent value="details">
          <Stack>
            <Text>{risk.summary}</Text>
            <Facts items={[
              { label: "Likelihood", value: risk.likelihood }, { label: "Impact", value: risk.impact },
              { label: "Owner", value: <Stack direction="row" gap="xs"><Avatar name={risk.owner} size="sm" />{risk.owner}</Stack> },
              { label: "Due", value: risk.due }, { label: "Area", value: risk.area },
            ]} />
          </Stack>
        </TabsContent>
        <TabsContent value="controls">
          {risk.controls.length ? (
            <List label="Linked controls">
              {controls.filter((c) => risk.controls.includes(c.id)).map((c) => (
                <ListItem key={c.id} icon="verified_user" title={c.name} description={`Owner: ${c.owner}`} meta={c.id} href="#/controls" />
              ))}
            </List>
          ) : <Empty icon="link_off" title="No controls linked" description="An agent can look for controls that fit. You decide which are linked." actions={<><Button size="sm" icon="auto_awesome" onClick={() => go(`give/${risk.id}`)}>Have one found</Button><Button variant="secondary" size="sm" icon="add" onClick={say("Control linked")}>Link by hand</Button></>} />}
        </TabsContent>
        <TabsContent value="history">
          <List label="History">
            <ListItem icon="edit" title="Rating changed to High" description="Anna Lindqvist" meta="2026 / 12 / 18" />
            <ListItem icon="comment" title="Comment added" description="Escalated to the risk committee." meta="2026 / 12 / 11" />
            <ListItem icon="add" title="Risk created" description="Erik Hansen" meta="2026 / 10 / 02" />
          </List>
        </TabsContent>
      </Tabs>
    </Page>
  );
}

/** The register with what was decided about it. */
function useRisks() {
  const rated = useDesk().all.find((w) => w.id === "W-22");
  return rated?.answer && !rated.declined ? risks.map((r) => (r.id === rated.about?.id ? { ...r, level: "critical" as const, likelihood: "Likely" } : r)) : risks;
}

/** The register. `find` comes from a chart whose bar leads here, and starts the search. */
function Risks({ selected, find = "" }: { selected?: string; find?: string }) {
  const risks = useRisks();
  const [filter, setFilter] = React.useState(find);
  const risk = risks.find((r) => r.id === selected);
  const shown = risks.filter((r) => `${r.id} ${r.title} ${r.area}`.toLowerCase().includes(filter.toLowerCase()));
  return (
    <SplitView listLabel="Risks" onBack={() => go("risks")} backLabel="All risks"
      list={
        <>
          <Page title="Risk register" actions={<Button variant="ghost" icon="add" aria-label="New risk, by hand" onClick={() => go("new")} />}>
            <Input icon="search" placeholder="Search risks" aria-label="Search risks" value={filter} onChange={(e) => setFilter(e.target.value)} />
          </Page>
          {shown.length === 0 && <Empty icon="search_off" title="No risks match" description={`Nothing in the register contains "${filter}".`}
            actions={<Button variant="secondary" size="sm" onClick={() => setFilter("")}>Clear the search</Button>} />}
          <List label="Risks">
            {shown.map((r) => (
              <ListItem key={r.id} title={r.title} description={`${r.area} · ${r.owner}`} meta={r.id} trailing={<Status level={r.level} />}
                href={`#/risks/${r.id}`} selected={r.id === selected} />
            ))}
          </List>
        </>
      }
      detail={risk && <RiskDetail key={risk.id} risk={risk} />}
      placeholder={<Empty icon="list_alt" title="Select a risk" description="Its details, controls and history open here." />}
    />
  );
}

const processes = ["Payments", "Onboarding", "Lending", "Treasury", "Trading", "HR", "IT operations", "Procurement"];

function NewRisk() {
  const [due, setDue] = React.useState<Date | undefined>();
  const [period, setPeriod] = React.useState<DateRange | undefined>();
  const [saving, setSaving] = React.useState(false);
  /* Someone who left the page while it saved stays where they went. */
  const here = React.useRef(true);
  React.useEffect(() => { here.current = true; return () => { here.current = false; }; }, []);
  const save = () => {
    setSaving(true);
    setTimeout(() => { toast.add({ title: "Risk saved", description: "R-105 was added to the register.", type: "success" }); if (here.current) go("risks"); }, 900);
  };
  return (
    <Page eyebrow="Risk register" title="New risk" width="narrow" description="Describe the risk in a sentence. You can add controls and evidence after saving.">
      <Kept app="Risk workspace" />
      <Form onSubmit={(e) => { e.preventDefault(); save(); }}>
        <Stack>
          <Field label="Title"><Input required placeholder="What could go wrong?" /></Field>
          <Grid tile="md">
            <Field label="Area">
              <Select items={{ aml: "AML", op: "Operational risk", cy: "Cyber security", mo: "Model risk" }}>
                <SelectTrigger placeholder="Choose an area" />
                <SelectContent>
                  <SelectItem value="aml">AML</SelectItem><SelectItem value="op">Operational risk</SelectItem>
                  <SelectItem value="cy">Cyber security</SelectItem><SelectItem value="mo">Model risk</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field label="Review by"><DatePicker value={due} onValueChange={setDue} /></Field>
          </Grid>
          <Field label="Description" optional><Textarea placeholder="Cause, event and consequence" /></Field>
          <Field label="Affected processes" description="Pick all that apply.">
            <Combobox items={processes} multiple defaultValue={["Payments"]}>
              <ComboboxChips placeholder="Search processes" />
              <ComboboxContent>{(item: string) => <ComboboxItem key={item} value={item}>{item}</ComboboxItem>}</ComboboxContent>
            </Combobox>
          </Field>
          <Grid tile="md">
            <Field label="Estimated loss" optional>
              <InputGroup>
                <InputGroupInput inputMode="numeric" placeholder="0" />
                <InputGroupAddon align="end">SEK</InputGroupAddon>
              </InputGroup>
            </Field>
            <Field label="Assessment period"><DateRangePicker value={period} onValueChange={setPeriod} /></Field>
          </Grid>
          <Fieldset legend="Likelihood">
            <RadioGroup defaultValue="possible">
              <Radio value="unlikely" label="Unlikely" description="Less than once in 10 years" />
              <Radio value="possible" label="Possible" description="Once in 2 to 10 years" />
              <Radio value="likely" label="Likely" description="At least once in 2 years" />
            </RadioGroup>
          </Fieldset>
          <Switch label="Notify the risk owner" defaultChecked />
          <ActionBar>
            <Button variant="secondary" onClick={() => go("risks")}>Cancel</Button>
            <Button type="submit" loading={saving}>{saving ? "Saving" : "Save risk"}</Button>
          </ActionBar>
        </Stack>
      </Form>
    </Page>
  );
}

/** Filters first: beside the table on a wide screen, folded above it on a narrow one. */
const results = ["Effective", "Partly effective", "Deficient", "Not tested"];
function Controls() {
  const [query, setQuery] = React.useState("");
  const [chosen, setChosen] = React.useState<string[]>([]);
  const shown = controls.filter((c) => (chosen.length === 0 || chosen.includes(c.result)) && `${c.id} ${c.name} ${c.owner}`.toLowerCase().includes(query.toLowerCase()));
  return (
    <Page eyebrow="Control library" title="Controls" description="Tables turn into stacked cards when they run out of room.">
      <Columns sidePosition="start" sideLabel="Filters" sideNote={chosen.length ? `${chosen.length} chosen` : undefined} side={
        <Fieldset legend="Result">
          <CheckboxGroup value={chosen} onValueChange={setChosen}>{results.map((r) => <Checkbox key={r} value={r} label={r} />)}</CheckboxGroup>
        </Fieldset>
      }>
        <Toolbar label="Search controls"
          search={<Input icon="search" placeholder="Search controls" aria-label="Search controls" value={query} onChange={(e) => setQuery(e.target.value)} />}
          actions={<Button variant="ghost" icon="download" onClick={say("List exported", "The file is in your downloads.")}>Export</Button>} />
        <Table caption="Key controls" getRowId={(r) => r.id} data={shown}
          columns={[
            { key: "id", header: "ID" }, { key: "name", header: "Control" }, { key: "owner", header: "Owner" },
            { key: "tested", header: "Last tested" },
            { key: "result", header: "Result", render: (r) => <Status level={r.result === "Effective" ? "low" : r.result === "Deficient" ? "high" : r.result === "Not tested" ? "none" : "medium"}>{r.result}</Status> },
          ]} />
      </Columns>
    </Page>
  );
}

function RowMenu({ label }: { label: string }) {
  const [asking, setAsking] = React.useState(false);
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="ghost" size="sm" icon="more_vert" aria-label={label} />} />
        <DropdownMenuContent><DropdownMenuItem onClick={say("Opened")}>Open</DropdownMenuItem><DropdownMenuItem onClick={() => setAsking(true)}>Remove</DropdownMenuItem></DropdownMenuContent>
      </DropdownMenu>
      <AlertDialog open={asking} onOpenChange={setAsking}>
        <AlertDialogContent>
          <DialogHeader>
            <AlertDialogTitle>Remove it from Nordic Bank AB?</AlertDialogTitle>
            <AlertDialogDescription>Everyone in the workspace loses access. This can’t be undone.</AlertDialogDescription>
          </DialogHeader>
          <DialogFooter><AlertDialogCancel /><AlertDialogAction onClick={() => server().then(say("Removed"))}>Remove</AlertDialogAction></DialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

interface Doc { id: string; name: string; owner: string; level: StatusLevel; due: string }
const docs: Doc[] = [
  { id: "D-1", name: "Ownership structure", owner: "Anna Lindqvist", level: "low", due: "2027 / 01 / 08" },
  { id: "D-2", name: "Source of funds", owner: "Erik Hansen", level: "high", due: "2027 / 01 / 12" },
  { id: "D-3", name: "Sanctions screening", owner: "Sofia Berg", level: "medium", due: "2027 / 01 / 20" },
  { id: "D-4", name: "Board resolution", owner: "Erik Hansen", level: "low", due: "2027 / 02 / 02" },
];
/** Ratings sort by how serious they are, not by the alphabet. */
const severity: Record<StatusLevel, number> = { none: 0, info: 1, low: 2, medium: 3, high: 4, critical: 5 };
const docColumns: DataTableColumn<Doc>[] = [
  { accessorKey: "name", header: "Document" }, { accessorKey: "owner", header: "Owner" },
  { accessorKey: "level", header: "Risk", sortingFn: (a, b) => severity[a.original.level] - severity[b.original.level], cell: ({ row }) => <Status level={row.original.level} /> }, { accessorKey: "due", header: "Due" },
  { id: "actions", header: "Actions", enableSorting: false, meta: { actions: true }, cell: ({ row }) => <RowMenu label={`Actions for ${row.original.name}`} /> },
];
const levels = { all: "All risks", high: "High", medium: "Medium", low: "Low" };

/** A record page: the work in the main column, facts and people beside it. */
function Client() {
  const [level, setLevel] = React.useState("all");
  const [owner, setOwner] = React.useState("all");
  const [loading, setLoading] = React.useState(false);
  const refresh = () => { setLoading(true); void server().then(() => setLoading(false)); };
  const owners = { all: "All owners", ...Object.fromEntries(docs.map((d) => [d.owner, d.owner])) };
  const shown = docs.filter((d) => (level === "all" || d.level === level) && (owner === "all" || d.owner === owner));
  return (
    <Page breadcrumb={[{ label: "Clients", href: "#/client" }, { label: "Nordic Bank AB" }]} title="Nordic Bank AB" actions={<Button variant="secondary" icon="edit" onClick={say("Nordic Bank AB is open for editing")}>Edit</Button>}>
      <Columns side={<>
        <Section title="Details">
          <Facts items={[{ label: "Risk", value: <Status level="medium" /> }, { label: "Country", value: "Sweden" }, { label: "Next review", value: <Meta>2027 / 03 / 31</Meta> }]} />
        </Section>
        <Section title="Team" actions={<Button variant="ghost" size="sm" icon="add" onClick={say("Team member added")}>Add</Button>}>
          <List label="Team">
            {people.slice(0, 3).map(([n, r]) => <ListItem key={n} leading={<Avatar name={n} size="sm" />} title={n} description={r} actions={<RowMenu label={`Actions for ${n}`} />} />)}
          </List>
        </Section>
      </>}>
        <Section surface="none" title="Documents" actions={<Button variant="secondary" size="sm" icon="upload" onClick={say("Document uploaded")}>Upload</Button>}>
          <DataTable columns={docColumns} data={shown} loading={loading} getRowId={(d) => d.id} searchPlaceholder="Search documents" selectable
            actions={<><Button variant="ghost" icon="refresh" aria-label="Refresh" onClick={refresh} /><Button variant="ghost" icon="download" onClick={say("List exported", "The file is in your downloads.")}>Export</Button></>}
            selectionActions={(ids) => <Button variant="secondary" icon="archive" onClick={say(ids.length === 1 ? "1 document archived" : `${ids.length} documents archived`)}>Archive</Button>}
            filters={<>
              <Select items={owners} value={owner} onValueChange={(v) => setOwner(v as string)}>
                <SelectTrigger aria-label="Owner" />
                <SelectContent>{Object.entries(owners).map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent>
              </Select>
              <Select items={levels} value={level} onValueChange={(v) => setLevel(v as string)}>
                <SelectTrigger aria-label="Risk" />
                <SelectContent>{Object.entries(levels).map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent>
              </Select>
            </>} />
        </Section>
        <Section title="Notes">
          <Entry leading={<Avatar name="Anna Lindqvist" />} title="Anna Lindqvist" meta="2026 / 12 / 18" actions={<RowMenu label="Actions for the note from Anna Lindqvist" />}>The ownership chart is confirmed. Source of funds is still open: the client sends the last statement this week.</Entry>
          <Entry leading={<Avatar name="Erik Hansen" />} title="Erik Hansen" meta="2026 / 12 / 19">Thanks. I will keep the risk at medium until it is here.</Entry>
        </Section>
        <Section title="Exposure" description="SEK million, last four quarters">
          <Chart type="bar" xKey="q" height={200} series={[{ key: "v", label: "Exposure" }]} data={[{ q: "Q1", v: 12 }, { q: "Q2", v: 18 }, { q: "Q3", v: 15 }, { q: "Q4", v: 22 }]} summary="Exposure by quarter: 12, 18, 15 and 22 million" />
        </Section>
      </Columns>
    </Page>
  );
}

const messages = [
  { id: "1", title: "Sanctions alert to review", from: "Nordic Bank AB", date: "12 / 21" }, { id: "2", title: "Missing board resolution", from: "Nordic Bank AB", date: "12 / 20" },
  { id: "3", title: "Interview notes are ready", from: "Fjord Invest", date: "12 / 18" }, { id: "4", title: "New owner registered", from: "Baltic Lending", date: "12 / 17" },
  { id: "5", title: "Quarterly review is due", from: "Fjord Invest", date: "12 / 15" }, { id: "6", title: "Client replied", from: "Baltic Lending", date: "12 / 11" },
];
const conversation = [
  ["Anna Lindqvist", "12 / 18, 09:12", "The latest resolution on file is from 2024. Could you send the current one before the review on 2027 / 03 / 31?"],
  ["Lars Holm", "12 / 18, 11:40", "Of course. The board met in November, so there should be a newer one. I will ask our secretary."],
  ["Lars Holm", "12 / 19, 15:05", "The secretary has found it. Two signatures are missing, and both people are travelling until Monday."],
  ["Anna Lindqvist", "12 / 19, 15:20", "That is fine, there is time. Can the two of them sign electronically?"],
  ["Lars Holm", "12 / 20, 08:47", "Yes, they can. I will forward it here as soon as it is complete."],
];
const drafted = "Thank you, Lars. Electronic signatures are fine. We need the signed resolution by 2027 / 01 / 15, so that it is in place for the review.";
/** List and detail inside a page: under its title, a banner and tabs, it fills what is left of the window. */
function Inbox({ selected }: { selected?: string }) {
  const [overdue, setOverdue] = React.useState(true);
  const [sent, setSent] = React.useState<{ to: string; text: string }[]>([]);
  const message = messages.find((m) => m.id === selected);
  const mine = sent.filter((m) => m.to === selected);
  const split = (rows: typeof messages) => (
    <SplitView listLabel="Messages" onBack={() => go("inbox")} backLabel="All messages"
      list={<List label="Messages">{rows.map((m) => <ListItem key={m.id} title={m.title} description={m.from} meta={m.date} href={`#/inbox/${m.id}`} selected={m.id === selected} />)}</List>}
      detail={message && (
        <Page key={message.id} titleAs="h2" eyebrow={message.from} title={message.title}>
          {conversation.map(([name, date, text]) => <Entry key={date} leading={<Avatar name={name} />} title={name} meta={date}>{text}</Entry>)}
          {mine.map((m, i) => <Entry key={i} leading={<Avatar name="Anna Lindqvist" />} title="Anna Lindqvist" meta="Now">{m.text}</Entry>)}
          {/* The answer is drafted. What one writes instead goes as the reply. */}
          {mine.length === 0 && <Question title="Send this answer to Lars Holm?" description="Drafted for you from the conversation. Or write your own." options={[{ value: "send", label: "Send it" }]} onAnswer={({ text }) => server().then(() => setSent((all) => [...all, { to: message.id, text: text || drafted }]))}><Text>{drafted}</Text></Question>}
          <MessageBar label={`Reply to ${message.from}`} actions={<Button variant="ghost" icon="attach_file" aria-label="Attach a file" onClick={say("File attached")} />}
            onSend={(text) => server().then(() => setSent((all) => [...all, { to: message.id, text }]))} />
        </Page>
      )}
      placeholder={<Empty icon="mail" title="Select a message" />} />
  );
  return (
    <Page title="Inbox">
      {overdue && <Alert tone="warning" title="Two reviews are overdue" onDismiss={() => setOverdue(false)}>Assign them before Friday.</Alert>}
      <Tabs defaultValue="open" onValueChange={() => { if (selected) go("inbox"); }}>
        <TabsList aria-label="Messages"><TabsTrigger value="open">Open</TabsTrigger><TabsTrigger value="closed">Closed</TabsTrigger></TabsList>
        <TabsContent value="open">{split(messages)}</TabsContent>
        <TabsContent value="closed">{split(messages.slice(4))}</TabsContent>
      </Tabs>
    </Page>
  );
}

const shade = (a: string, b: string) => "data:image/svg+xml," + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="800" height="600" fill="url(#g)"/></svg>`);

const named = (labels: readonly string[]) => labels.map((label) => ({ value: label, label }));
const actionCounts = Object.entries({ Compliance: [4, 7, 2, 18], Operations: [1, 3, 0, 9], "IT security": [6, 12, 5, 24], Finance: [0, 2, 1, 6] })
  .flatMap(([team, counts]) => ["To do", "In progress", "In review", "Done"].map((status, i) => ({ team, status, count: counts[i] })));
const testCounts = Object.entries({ AML: [1, 2, 14, 3], "Cyber security": [0, 1, 22, 0], "Third party": [2, 0, 7, 5], "Model risk": [0, 0, 6, 1] })
  .flatMap(([area, counts]) => ["Failed", "Partly", "Passed", "Not tested"].map((result, i) => ({ area, result, count: counts[i] })));

function Reports() {
  return (
    <Page eyebrow="Library" title="Reports">
      <Grid>
        <Card titleAs="h2" href="#/reports" image={shade("#3a3a38", "#b6b4ad")} eyebrow="Board report" title="Q4 risk and compliance overview" tags={["Board", "Q4"]} meta="2026 / 12 / 19" description="Status of top risks, control testing and regulatory change for the board meeting." />
        <Card titleAs="h2" href="#/reports" image={shade("#777670", "#e9e8e6")} eyebrow="Assessment" title="DORA readiness assessment" tags={["DORA"]} meta="2026 / 11 / 30" description="Gap analysis against the ICT risk management framework and incident reporting rules." />
        <Card titleAs="h2" href="#/reports" image={shade("#000000", "#777670")} eyebrow="Thematic review" title="Sanctions screening effectiveness" tags={["AML"]} meta="2026 / 10 / 14" description="Sample testing of 2,400 alerts across correspondent banking flows." />
        <Card titleAs="h2" accent title="Schedule the Q1 report" description="Reports build themselves from the register on the first working day of the quarter." />
      </Grid>
      <Grid tile="lg">
        <Section title="Actions" description="Open and closed this quarter">
          <Matrix label="Actions by team and status" data={actionCounts} getCount={(a) => a.count}
            rows={{ key: "team", label: "Team", items: named(["Compliance", "Operations", "IT security", "Finance"]) }} columns={{ key: "status", label: "Status", items: named(["To do", "In progress", "In review", "Done"]) }} />
        </Section>
        <Section title="Control tests" description="Result of the last test">
          <Matrix label="Controls by area and test result" data={testCounts} getCount={(c) => c.count}
            getLevel={({ column }) => (column === "Failed" ? "high" : column === "Partly" ? "medium" : column === "Passed" ? "low" : undefined)} levelLabels={{ high: "Failed", medium: "Partly", low: "Passed" }}
            rows={{ key: "area", label: "Area", items: named(["AML", "Cyber security", "Third party", "Model risk"]) }} columns={{ key: "result", label: "Test result", items: named(["Failed", "Partly", "Passed", "Not tested"]) }} />
        </Section>
      </Grid>
    </Page>
  );
}

const people = [["Anna Lindqvist", "Head of compliance"], ["Erik Hansen", "Operational risk"], ["Sofia Berg", "Information security"], ["Jonas Nyberg", "Model validation"], ["Maja Ek", "AML analyst"]];
function Team() {
  return (
    <Page eyebrow="Workspace" title="Team" width="narrow">
      <Section title="Members" description="Five people have access" actions={<Button variant="secondary" size="sm" icon="add" onClick={say("Invitation sent")}>Invite</Button>}>
        <List label="Members">
          {people.map(([n, r]) => <ListItem key={n} leading={<Avatar name={n} />} title={n} description={r} actions={<Button variant="secondary" size="sm" aria-label={`Remove ${n}`} onClick={say(`${n} was removed`)}>Remove</Button>} />)}
        </List>
      </Section>
    </Page>
  );
}

function Settings() {
  return (
    <Page eyebrow="Workspace" title="Settings" width="narrow">
      <Section title="Workspace"><Field label="Workspace name"><Input defaultValue="Nordic Bank" /></Field></Section>
      <Section title="Notifications" description="Choose what reaches you by email.">
        <List label="Notifications">
          <ListItem title="A risk I own changes rating" actions={<Switch aria-label="A risk I own changes rating" defaultChecked />} />
          <ListItem title="A control I own fails a test" actions={<Switch aria-label="A control I own fails a test" defaultChecked />} />
          <ListItem title="Weekly summary" description="Every Monday morning" actions={<Switch aria-label="Weekly summary" />} />
        </List>
      </Section>
      <ActionBar><Button onClick={say("Settings saved")}>Save settings</Button></ActionBar>
    </Page>
  );
}

/* ---------- App ---------- */

function App() {
  const [view, sub, more = ""] = useRoute();
  const { all } = useDesk();
  const ask = useAsk();
  const [news, setNews] = React.useState(false);
  const at = (v: string) => view === v;
  const navigation: SideNavSection[] = [
    { items: [
      { label: "Overview", href: "#/overview", icon: "dashboard", current: at("overview") },
      { label: "Work", href: "#/work", icon: "rate_review", count: all.filter(waits).length || undefined, current: at("work") || at("give") },
      { label: "Risks", href: "#/risks", icon: "warning", current: at("risks") || at("new") },
      { label: "Controls", href: "#/controls", icon: "verified_user", current: at("controls") },
      { label: "Reports", href: "#/reports", icon: "description", current: at("reports") },
      { label: "Risk map", href: "#/map", icon: "grid_view", current: at("map") },
    ] },
    { label: "Workspace", items: [
      { label: "Client file", href: "#/client", icon: "folder", current: at("client") },
      { label: "Inbox", href: "#/inbox", icon: "inbox", current: at("inbox") },
      { label: "Team", href: "#/team", icon: "group", current: at("team") },
      { label: "Your feedback", href: "#/feedback", icon: "chat", current: at("feedback") },
      { label: "Settings", href: "#/settings", icon: "settings", current: at("settings") },
    ] },
  ];
  const content =
    at("work") ? <WorkView selected={sub} /> :
    at("give") ? <Give key={sub} about={risks.some((r) => r.id === sub) ? on(sub) : undefined} again={again} /> :
    at("risks") ? <Risks selected={sub === "in" ? undefined : sub} find={sub === "in" ? decodeURIComponent(more) : undefined} /> :
    at("map") ? <MapView /> :
    at("new") ? <NewRisk /> :
    at("controls") ? <Controls /> :
    at("reports") ? <Reports /> :
    at("client") ? <Client /> :
    at("inbox") ? <Inbox selected={sub} /> :
    at("feedback") ? <Feedback app="Risk workspace" /> :
    at("team") ? <Team /> :
    at("settings") ? <Settings /> : <Overview />;
  // The main action gives work to an agent, about the risk one looks at. Where one can write already, or fills in a form, it steps aside.
  const primaryAction = at("new") || at("settings") || at("give") || at("feedback") || ((at("inbox") || at("work")) && sub) ? undefined : { label: "Give a task", icon: "auto_awesome", href: at("risks") && sub ? `#/give/${sub}` : "#/give" };
  return (
    <AppShell title="Risk workspace" view={navigation.flatMap((s) => s.items).find((i) => i.current)?.label ?? "Overview"} homeHref={HOME} navigation={navigation} primaryAction={primaryAction}
      actions={<>
        {labButton}
        <Popover open={news} onOpenChange={setNews}>
          <PopoverTrigger render={<Button variant="ghost" icon="notifications" aria-label="Notifications" />} />
          <PopoverContent align="end">
            <PopoverTitle>Notifications</PopoverTitle>
            <List label="Notifications">
              <ListItem title="Control C-12 failed its test" description="2026 / 12 / 21" href="#/controls" onClick={() => setNews(false)} />
              <ListItem title="Board report is ready to review" description="2026 / 12 / 19" href="#/reports" onClick={() => setNews(false)} />
            </List>
          </PopoverContent>
        </Popover>
      </>}
      apps={ourApps("Risk workspace")}
      search={{ placeholder: "Find something, or say what you need done…", onAsk: ask, groups: [
        { label: "Risks", items: risks.slice(0, 4).map((r) => ({ value: r.id, label: `${r.id} ${r.title}`, icon: "warning", onClick: () => go(`risks/${r.id}`) })) },
        { label: "Go to", items: [{ value: "new", label: "New risk, by hand", icon: "add", onClick: () => go("new") }, { value: "settings", label: "Settings", icon: "settings", onClick: () => go("settings") }] },
      ] }}
      account={{ name: "Anna Lindqvist", onSignOut: () => { window.location.href = "app.html#/signin"; }, menu: <><DropdownMenuItem icon="settings" onClick={() => go("settings")}>Settings</DropdownMenuItem><DropdownMenuItem icon="chat" onClick={() => go("feedback")}>Your feedback</DropdownMenuItem></> }}>
      {content}
      <Toaster />
    </AppShell>
  );
}

/* What the demo's AI makes of anything one writes or says in "New risk". */
const fill = pretendFill({
  Title: "Payment platform down for more than four hours", Area: "op", "Review by": "2027-03-31", Description: "A failed change at the hosting supplier stops card payments. Customers can't pay, and the outage has to be reported.",
  "Affected processes": ["Payments", "IT operations"], "Estimated loss": "2000000", "Assessment period": "2027-01-01/2027-06-30", Likelihood: "likely", "Notify the risk owner": false,
});
const voice = pretendVoice("The payment platform could go down for more than four hours. It is likely, and would cost about two million.");
createRoot(document.getElementById("root")!).render(<AdvisenseProvider onFill={fill} createRecorder={voice}><WorkProvider app="Risk workspace" start={work} understand={understand}><App /></WorkProvider></AdvisenseProvider>);
