/**
 * Demo: "Risk workspace", an application built only from @advisense/ui. It has no CSS, no inline styles and no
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
  DataTable, DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, Facts, Entry, MessageBar, CommandDialog, Toaster, toast,
  AlertDialog, AlertDialogContent, AlertDialogTitle, AlertDialogDescription, AlertDialogCancel, AlertDialogAction, DialogHeader, DialogFooter,
  type StatusLevel, type SideNavSection, type DateRange, type DataTableColumn,
} from "@advisense/ui";
import { pretendFill, pretendVoice } from "./filler";
import { labButton } from "./lab-button";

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
  { area: "AML", critical: 1, high: 0, medium: 0, low: 1 },
  { area: "Op risk", critical: 0, high: 1, medium: 0, low: 1 },
  { area: "Cyber", critical: 0, high: 0, medium: 1, low: 0 },
  { area: "Model", critical: 0, high: 0, medium: 1, low: 0 },
  { area: "Regulatory", critical: 0, high: 0, medium: 1, low: 0 },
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

/* ---------- Views ---------- */

function Overview() {
  return (
    <Page eyebrow="Nordic Bank · Q4 2026" title={<>Good morning, <em>Anna</em></>}
      description="Three risks need a decision before the board meeting on 2027 / 01 / 20."
      actions={<><Button variant="secondary" icon="download" onClick={say("Overview exported", "overview-q4-2026.pdf is in your downloads.")}>Export</Button><Button variant="ghost" icon="share" onClick={say("Link copied", "Anyone in the workspace can open it.")}>Share</Button></>}>
      <Alert tone="warning" title="Sanctions list is 14 days old" actions={<Button variant="secondary" size="sm" onClick={() => go("risks/R-104")}>Review</Button>}>
        Control C-12 failed its last test. Screening may miss recently listed parties.
      </Alert>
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
            series={[{ key: "critical", label: "Critical", level: "critical" }, { key: "high", label: "High", level: "high" }, { key: "medium", label: "Medium", level: "medium" }, { key: "low", label: "Low", level: "low" }]} data={byArea} />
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
          ) : <Empty icon="link_off" title="No controls linked" description="Link a control to show how this risk is mitigated." actions={<Button variant="secondary" size="sm" icon="add" onClick={say("Control linked")}>Link control</Button>} />}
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

function Risks({ selected }: { selected?: string }) {
  const [filter, setFilter] = React.useState("");
  const risk = risks.find((r) => r.id === selected);
  const shown = risks.filter((r) => `${r.id} ${r.title} ${r.area}`.toLowerCase().includes(filter.toLowerCase()));
  return (
    <SplitView listLabel="Risks" onBack={() => go("risks")} backLabel="All risks"
      list={
        <>
          <Page title="Risk register">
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
    <Page breadcrumb={[{ label: "Clients", href: "#/client" }, { label: "Nordic Bank AB" }]} title="Nordic Bank AB" actions={<Button icon="edit" onClick={say("Nordic Bank AB is open for editing")}>Edit</Button>}>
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
/** List and detail inside a page: under its title, a banner and tabs, it fills what is left of the window. */
function Inbox({ selected }: { selected?: string }) {
  const [overdue, setOverdue] = React.useState(true);
  const [sent, setSent] = React.useState<{ to: string; text: string }[]>([]);
  const message = messages.find((m) => m.id === selected);
  const split = (rows: typeof messages) => (
    <SplitView listLabel="Messages" onBack={() => go("inbox")} backLabel="All messages"
      list={<List label="Messages">{rows.map((m) => <ListItem key={m.id} title={m.title} description={m.from} meta={m.date} href={`#/inbox/${m.id}`} selected={m.id === selected} />)}</List>}
      detail={message && (
        <Page key={message.id} titleAs="h2" eyebrow={message.from} title={message.title}>
          {conversation.map(([name, date, text]) => <Entry key={date} leading={<Avatar name={name} />} title={name} meta={date}>{text}</Entry>)}
          {sent.filter((m) => m.to === message.id).map((m, i) => <Entry key={i} leading={<Avatar name="Anna Lindqvist" />} title="Anna Lindqvist" meta="Now">{m.text}</Entry>)}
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
  const [view, sub] = useRoute();
  const [search, setSearch] = React.useState(false);
  const [news, setNews] = React.useState(false);
  const at = (v: string) => view === v;
  const navigation: SideNavSection[] = [
    { items: [
      { label: "Overview", href: "#/overview", icon: "dashboard", current: at("overview") },
      { label: "Risks", href: "#/risks", icon: "warning", count: 6, current: at("risks") || at("new") },
      { label: "Controls", href: "#/controls", icon: "verified_user", current: at("controls") },
      { label: "Reports", href: "#/reports", icon: "description", current: at("reports") },
      { label: "Risk map", href: "#/map", icon: "grid_view", current: at("map") },
    ] },
    { label: "Workspace", items: [
      { label: "Client file", href: "#/client", icon: "folder", current: at("client") },
      { label: "Inbox", href: "#/inbox", icon: "inbox", current: at("inbox") },
      { label: "Team", href: "#/team", icon: "group", current: at("team") },
      { label: "Settings", href: "#/settings", icon: "settings", current: at("settings") },
    ] },
  ];
  const content =
    at("risks") ? <Risks selected={sub} /> :
    at("map") ? <MapView /> :
    at("new") ? <NewRisk /> :
    at("controls") ? <Controls /> :
    at("reports") ? <Reports /> :
    at("client") ? <Client /> :
    at("inbox") ? <Inbox selected={sub} /> :
    at("team") ? <Team /> :
    at("settings") ? <Settings /> : <Overview />;
  // A task page (the form) has its own ActionBar and a conversation its MessageBar, so the floating action steps aside there.
  const primaryAction = at("new") || at("settings") || (at("inbox") && sub) ? undefined : { label: "New risk", icon: "add", href: "#/new" };
  return (
    <AppShell title="Risk workspace" homeHref="#/overview" navigation={navigation} primaryAction={primaryAction}
      actions={<>
        {labButton}
        <Button variant="ghost" icon="search" aria-label="Search" onClick={() => setSearch(true)} />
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
        <Avatar name="Anna Lindqvist" size="sm" />
      </>}>
      {content}
      <CommandDialog open={search} onOpenChange={setSearch} placeholder="Search risks and pages…"
        groups={[
          { label: "Risks", items: risks.slice(0, 4).map((r) => ({ value: r.id, label: `${r.id} ${r.title}`, icon: "warning", onClick: () => go(`risks/${r.id}`) })) },
          { label: "Go to", items: [{ value: "new", label: "New risk", icon: "add", onClick: () => go("new") }, { value: "settings", label: "Settings", icon: "settings", onClick: () => go("settings") }] },
        ]} />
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
createRoot(document.getElementById("root")!).render(<AdvisenseProvider onFill={fill} createRecorder={voice}><App /></AdvisenseProvider>);
