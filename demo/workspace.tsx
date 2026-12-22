/**
 * Demo: "Risk workspace", an application built only from @advisense/ui. It has no CSS, no inline styles and no
 * breakpoints of its own: every change between phone, foldable, tablet and desktop comes from the library.
 * Routes live in the URL hash so each view can be opened directly: #/overview, #/risks, #/risks/R-104, #/new …
 */
import * as React from "react";
import { createRoot } from "react-dom/client";
import {
  AppShell, Page, Grid, Stack, SplitView, List, ListItem, ActionBar,
  Button, ButtonGroup, Tile, Stat, Chart, Alert, Status, Tag, Avatar, Heading, Eyebrow, Meta, Rule, Empty, Text,
  Tabs, TabsList, TabsTrigger, TabsContent, Table, Card,
  Form, Field, Input, InputGroup, InputGroupAddon, InputGroupInput, Combobox, ComboboxChips, ComboboxContent, ComboboxItem, DateRangePicker, Textarea, Select, SelectTrigger, SelectContent, SelectItem, RadioGroup, Radio, DatePicker, Switch, Fieldset,
  Popover, PopoverTrigger, PopoverContent, PopoverTitle,
  CommandDialog, Toaster, toast,
  type StatusLevel, type SideNavSection, type DateRange,
} from "@advisense/ui";

/* ---------- Data ---------- */

interface Risk {
  id: string; title: string; area: string; owner: string; level: StatusLevel; due: string;
  summary: string; likelihood: string; impact: string; controls: string[];
}
const risks: Risk[] = [
  { id: "R-104", title: "Sanctions screening gaps in correspondent banking", area: "AML", owner: "Anna Lindqvist", level: "high", due: "2027 / 01 / 15",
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
    summary: "312 high-risk customers are past their periodic review date.", likelihood: "Possible", impact: "Minor", controls: ["C-12"] },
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
  { area: "AML", high: 1, medium: 0, low: 1 },
  { area: "Op risk", high: 1, medium: 0, low: 1 },
  { area: "Cyber", high: 0, medium: 1, low: 0 },
  { area: "Model", high: 0, medium: 1, low: 0 },
  { area: "Regulatory", high: 0, medium: 1, low: 0 },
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

/* ---------- Views ---------- */

function Overview() {
  return (
    <Page eyebrow="Nordic Bank · Q4 2026" title={<>Good morning, <em>Anna</em></>}
      description="Three risks need a decision before the board meeting on 2027 / 01 / 20."
      actions={<><Button variant="secondary" icon="download" onClick={say("Overview exported", "overview-q4-2026.pdf is in your downloads.")}>Export</Button><Button variant="ghost" icon="share" onClick={say("Link copied", "Anyone in the workspace can open it.")}>Share</Button></>}>
      <Alert tone="warning" title="Sanctions list is 14 days old" action={{ label: "Review", onClick: () => go("risks/R-104") }}>
        Control C-12 failed its last test. Screening may miss recently listed parties.
      </Alert>
      <Grid tile="sm">
        <Stat label="Open risks" value="37" delta="+4 vs Q3" trend="up" accent />
        <Stat label="High" value="6" delta="+2 vs Q3" trend="up" />
        <Stat label="Controls tested" value="82%" delta="+9 pts" trend="up" />
        <Stat label="Overdue actions" value="5" delta="−3 vs Q3" trend="down" />
      </Grid>
      <Grid tile="sm" gap="sm">
        <Tile icon="fact_check" title="Control tests" description="4 due this week" href="#/controls" accent />
        <Tile icon="description" title="Board report" description="Draft ready" href="#/reports" />
        <Tile icon="gavel" title="Regulatory change" description="2 new rules" href="#/reports" />
        <Tile icon="group" title="Team" description="5 people" href="#/team" />
      </Grid>
      <Grid tile="lg">
        <Stack gap="sm">
          <Heading as="h2" size="xs">Open risks by area</Heading>
          <Chart type="bar" stacked summary="Open risks by area and rating" xKey="area" height={260}
            series={[{ key: "high", label: "High" }, { key: "medium", label: "Medium" }, { key: "low", label: "Low" }]} data={byArea} />
        </Stack>
        <Stack gap="sm">
          <Heading as="h2" size="xs">Due this month</Heading>
          <List label="Due this month">
            {risks.filter((r) => r.due.startsWith("2027 / 01")).map((r) => (
              <ListItem key={r.id} title={r.title} meta={r.due} trailing={<Status level={r.level} />} href={`#/risks/${r.id}`} />
            ))}
          </List>
        </Stack>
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
            <Grid tile="sm" gap="sm">
              <Stat label="Likelihood" value={risk.likelihood} />
              <Stat label="Impact" value={risk.impact} />
            </Grid>
            <Rule />
            <Grid tile="sm" gap="sm">
              <Stack gap="xs"><Eyebrow>Owner</Eyebrow><Stack direction="row" gap="xs"><Avatar name={risk.owner} size="sm" />{risk.owner}</Stack></Stack>
              <Stack gap="xs"><Eyebrow>Due</Eyebrow><Meta>{risk.due}</Meta></Stack>
              <Stack gap="xs"><Eyebrow>Area</Eyebrow><span><Tag>{risk.area}</Tag></span></Stack>
            </Grid>
          </Stack>
        </TabsContent>
        <TabsContent value="controls">
          {risk.controls.length ? (
            <List label="Linked controls">
              {controls.filter((c) => risk.controls.includes(c.id)).map((c) => (
                <ListItem key={c.id} icon="verified_user" title={c.name} description={`Owner: ${c.owner}`} meta={c.id} href="#/controls" />
              ))}
            </List>
          ) : <Empty icon="link_off" title="No controls linked" description="Link a control to show how this risk is mitigated." action={<Button variant="secondary" size="sm" icon="add" onClick={say("Control linked")}>Link control</Button>} />}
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
            action={<Button variant="secondary" size="sm" onClick={() => setFilter("")}>Clear the search</Button>} />}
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
  const save = () => {
    setSaving(true);
    setTimeout(() => { toast.add({ title: "Risk saved", description: "R-105 was added to the register.", type: "success" }); go("risks"); }, 900);
  };
  return (
    <Page eyebrow="Risk register" title="New risk" width="narrow" description="Describe the risk in a sentence. You can add controls and evidence after saving.">
      <Form onSubmit={(e) => { e.preventDefault(); save(); }}>
        <Stack>
          <Field label="Title"><Input required placeholder="What could go wrong?" /></Field>
          <Grid tile="md" gap="sm">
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
          <Grid tile="md" gap="sm">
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

function Controls() {
  return (
    <Page eyebrow="Control library" title="Controls" description="Tables turn into stacked cards when they run out of room.">
      <Table caption="Key controls" rowKey={(r) => r.id} rows={controls}
        columns={[
          { key: "id", header: "ID" }, { key: "name", header: "Control" }, { key: "owner", header: "Owner" },
          { key: "tested", header: "Last tested" },
          { key: "result", header: "Result", render: (r) => <Status level={r.result === "Effective" ? "low" : r.result === "Deficient" ? "high" : r.result === "Not tested" ? "none" : "medium"}>{r.result}</Status> },
        ]} />
    </Page>
  );
}

const shade = (a: string, b: string) => "data:image/svg+xml," + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="800" height="600" fill="url(#g)"/></svg>`);

function Reports() {
  return (
    <Page eyebrow="Library" title="Reports">
      <Grid>
        <Card headingLevel={2} href="#/reports" image={shade("#3a3a38", "#b6b4ad")} eyebrow="Board report" title="Q4 risk and compliance overview" tags={["Board", "Q4"]} meta="2026 / 12 / 19" excerpt="Status of top risks, control testing and regulatory change for the board meeting." />
        <Card headingLevel={2} href="#/reports" image={shade("#777670", "#e9e8e6")} eyebrow="Assessment" title="DORA readiness assessment" tags={["DORA"]} meta="2026 / 11 / 30" excerpt="Gap analysis against the ICT risk management framework and incident reporting rules." />
        <Card headingLevel={2} href="#/reports" image={shade("#000000", "#777670")} eyebrow="Thematic review" title="Sanctions screening effectiveness" tags={["AML"]} meta="2026 / 10 / 14" excerpt="Sample testing of 2,400 alerts across correspondent banking flows." />
        <Card headingLevel={2} variant="accent" title="Schedule the Q1 report" excerpt="Reports build themselves from the register on the first working day of the quarter." />
      </Grid>
    </Page>
  );
}

const people = [["Anna Lindqvist", "Head of compliance"], ["Erik Hansen", "Operational risk"], ["Sofia Berg", "Information security"], ["Jonas Nyberg", "Model validation"], ["Maja Ek", "AML analyst"]];
function Team() {
  return (
    <Page eyebrow="Workspace" title="Team">
      <Grid tile="md" gap="sm">
        {people.map(([n, r]) => (
          <Stack key={n} direction="row" gap="sm"><Avatar name={n} /><Stack gap="xs"><span>{n}</span><Meta>{r}</Meta></Stack></Stack>
        ))}
      </Grid>
    </Page>
  );
}

function Settings() {
  return (
    <Page eyebrow="Workspace" title="Settings" width="narrow">
      <Fieldset legend="Notifications" description="Choose what reaches you by email.">
        <Stack gap="sm">
          <Switch label="A risk I own changes rating" defaultChecked />
          <Switch label="A control I own fails a test" defaultChecked />
          <Switch label="Weekly summary" />
        </Stack>
      </Fieldset>
      <Field label="Workspace name"><Input defaultValue="Nordic Bank" /></Field>
      <ActionBar><Button onClick={say("Settings saved")}>Save settings</Button></ActionBar>
    </Page>
  );
}

/* ---------- App ---------- */

function App() {
  const [view, sub] = useRoute();
  const [search, setSearch] = React.useState(false);
  const at = (v: string) => view === v;
  const navigation: SideNavSection[] = [
    { items: [
      { label: "Overview", href: "#/overview", icon: "dashboard", current: at("overview") },
      { label: "Risks", href: "#/risks", icon: "warning", count: 6, current: at("risks") || at("new") },
      { label: "Controls", href: "#/controls", icon: "verified_user", current: at("controls") },
      { label: "Reports", href: "#/reports", icon: "description", current: at("reports") },
    ] },
    { title: "Workspace", items: [
      { label: "Team", href: "#/team", icon: "group", current: at("team") },
      { label: "Settings", href: "#/settings", icon: "settings", current: at("settings") },
    ] },
  ];
  const content =
    at("risks") ? <Risks selected={sub} /> :
    at("new") ? <NewRisk /> :
    at("controls") ? <Controls /> :
    at("reports") ? <Reports /> :
    at("team") ? <Team /> :
    at("settings") ? <Settings /> : <Overview />;
  // A task page (the form) has its own ActionBar, so the floating action steps aside there.
  const primaryAction = at("new") || at("settings") ? undefined : { label: "New risk", icon: "add", href: "#/new" };
  return (
    <AppShell title="Risk workspace" homeHref="#/overview" navigation={navigation} primaryAction={primaryAction}
      actions={<>
        <Button variant="ghost" icon="search" aria-label="Search" onClick={() => setSearch(true)} />
        <Popover>
          <PopoverTrigger render={<Button variant="ghost" icon="notifications" aria-label="Notifications" />} />
          <PopoverContent align="end">
            <PopoverTitle>Notifications</PopoverTitle>
            <List label="Notifications">
              <ListItem title="Control C-12 failed its test" description="2026 / 12 / 21" href="#/controls" />
              <ListItem title="Board report is ready to review" description="2026 / 12 / 19" href="#/reports" />
            </List>
          </PopoverContent>
        </Popover>
        <Avatar name="Anna Lindqvist" size="sm" />
      </>}>
      {content}
      <CommandDialog open={search} onOpenChange={setSearch} placeholder="Search risks and pages…"
        groups={[
          { label: "Risks", items: risks.slice(0, 4).map((r) => ({ value: r.id, label: `${r.id} ${r.title}`, icon: "warning", onSelect: () => go(`risks/${r.id}`) })) },
          { label: "Go to", items: [{ value: "new", label: "New risk", icon: "add", onSelect: () => go("new") }, { value: "settings", label: "Settings", icon: "settings", onSelect: () => go("settings") }] },
        ]} />
      <Toaster />
    </AppShell>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
